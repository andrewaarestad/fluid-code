#include "Meter.h"
#include "application.h"



/* _____PROJECT INCLUDES_____________________________________________________ */


/* _____GLOBAL VARIABLES_____________________________________________________ */

ModbusMaster _node(METER_CONNECTION_SERIAL_PORT_NUMBER, MODBUS_SLAVE_ID);

/* _____PUBLIC FUNCTIONS_____________________________________________________ */
/**
Constructor.


@ingroup setup
*/
Meter::Meter(bool isFake)
{
    _u16BaudRate = METER_CONNECTION_SERIAL_BAUD;
    _isFake = isFake;
    _isFirstRead = true;

}



void Meter::connect(void)
{
    resetState();

    _node.begin(_u16BaudRate);

    //readErrorState();
    //readInnerDiameter();
}

float Meter::getMostRecentFlowRate(void)
{
    return _meterState.flow_rate;
}

uint32_t Meter::getMostRecentAccumulation(void)
{
    return _meterState.accumulation;
}

uint16_t Meter::getMostRecentErrorState(void)
{
    return _meterState.raw_error_bits;
}

uint8_t Meter::getMostRecentSignalQuality(void)
{
    return _meterState.signal_quality;
}

bool Meter::isFake(void)
{
    return _isFake;
}

void Meter::read(void)
{
    _ledController.startControl();

    if (_isFake){
        DEBUG_SERIAL_PORT.println("Generating random flow rate...");
        _ledController.ledDebugCode(DebugCodePurple,1,DurationMedium);
        generateFakeData();
    } else {

        DEBUG_SERIAL_PORT.println("Reading meter error state...");
        //readErrorState();

        //if (!hasError()){

            DEBUG_SERIAL_PORT.println("Reading meter values...");
            readFlowRate();
            readAccumulator();
        //} else {

        //    DEBUG_SERIAL_PORT.print("Meter had error: ");
        //    DEBUG_SERIAL_PORT.println(_meterState.raw_error_bits,HEX);
        //}

    }

    _ledController.stopControl();

    _lastReadMillis = millis();
    _isFirstRead = false;

}



/* _____PRIVATE FUNCTIONS____________________________________________________ */
/**
*/

void Meter::generateFakeData()
{
    if (!_isFirstRead){
        uint64_t currentMillis = millis();
        uint64_t millisSinceLastRead = currentMillis - _lastReadMillis;
        _meterState.accumulation += (_meterState.flow_rate * millisSinceLastRead / 1000);
    }

    if (_currentFakeRateDurationInNumberOfReads-- == 0){
        // We want data where there are often periods of no usage.
        // So, first we generate the chance of the rate being zero...
        if (random(100) > 40){
            _currentFakeFlowRate = 0;
        } else {
            // Generate a new fake flow rate as exponential distribution in [0,20]
            float seed = (float)random(100) / 100.0;
            seed = seed * seed;
            _currentFakeFlowRate = seed * 20;
        }

        // Generate new fake rate duration as uniform [0,5]
        _currentFakeRateDurationInNumberOfReads = random(5);
    }

    _meterState.flow_rate = _currentFakeFlowRate;

    if (_meterState.flow_rate != 0){
        // Add some noise to the flow rate
        _meterState.flow_rate = _meterState.flow_rate + (float)random(10) / 10;
    }
}

void Meter::resetState(void)
{
    _meterState.accumulation = 0;
    _meterState.flow_rate = 0;
    _meterState.raw_error_bits = 0;
    _meterState.inner_diameter = 0;
    _meterState.signal_quality = 0;
}


bool Meter::hasError(void)
{
    return (_meterState.raw_error_bits != 0);
}


void Meter::readFlowRate()
{
    uint8_t result = modbusRead(MODBUS_ADDRESS_FLOWRATE, 2);

    if (result == _node.ku8MBSuccess){
        _meterState.flow_rate = _node.realLatestDataRead;
    }
}

void Meter::readAccumulator()
{
    uint8_t result = modbusRead(MODBUS_ADDRESS_ACCUMULATOR, 2);

    if (result == _node.ku8MBSuccess){
        _meterState.accumulation = _node.u32LatestDataRead;
    }
}

void Meter::readErrorState()
{
    uint8_t result = modbusRead(MODBUS_ADDRESS_ERROR_STATE, 1);

    if (result == _node.ku8MBSuccess){
        _meterState.raw_error_bits = _node.u16LatestDataRead;
    }
}

void Meter::readSignalQuality()
{
    uint8_t result = modbusRead(MODBUS_ADDRESS_SIGNAL_STRENGTH, 1);

    if (result == _node.ku8MBSuccess){
        _meterState.signal_quality = _node.u16LatestDataRead;
    }
}

void Meter::readInnerDiameter()
{
    uint8_t result = modbusRead(MODBUS_ADDRESS_INNER_DIAMETER, 2);

    if (result == _node.ku8MBSuccess){
        _meterState.inner_diameter = _node.realLatestDataRead;
    }
}

uint8_t Meter::modbusRead(int registerToRead, int length)
{
    uint8_t result;

    _modbusTxCounter++;

    // set word 0 of TX buffer to least-significant word of counter (bits 15..0)
    // set word 1 of TX buffer to most-significant word of counter (bits 31..16)
    _node.setTransmitBuffer(0, lowWord(_modbusTxCounter));
    _node.setTransmitBuffer(1, highWord(_modbusTxCounter));

    result = _node.readHoldingRegisters(registerToRead, length);

    // do something with data if read is successful
    DEBUG_SERIAL_PORT.print("  ==> Response: ");
    switch(result){
      case _node.ku8MBSuccess:
      {
            DEBUG_SERIAL_PORT.println("ku8MBSuccess");

            _ledController.ledDebugCode(DebugCodeGreen,1,DurationMedium);
      }
      break;
      case _node.ku8MBInvalidSlaveID:
      {
          DEBUG_SERIAL_PORT.println("ku8MBInvalidSlaveID");

          _ledController.ledDebugCode(DebugCodeYellow,1,DurationMedium);
      }
      break;
      case _node.ku8MBInvalidFunction:
      {
          DEBUG_SERIAL_PORT.println("ku8MBInvalidFunction");

          _ledController.ledDebugCode(DebugCodeYellow,2,DurationMedium);
      }
      break;
      case _node.ku8MBResponseTimedOut:
      {
          DEBUG_SERIAL_PORT.println("ku8MBResponseTimedOut");

          _ledController.ledDebugCode(DebugCodeYellow,3,DurationMedium);
      }
      break;
      case _node.ku8MBInvalidCRC:
      {
          DEBUG_SERIAL_PORT.println("ku8MBInvalidCRC");

          _ledController.ledDebugCode(DebugCodeYellow,4,DurationMedium);
      }
      break;
    }

    return result;
}
