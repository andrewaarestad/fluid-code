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
Meter::Meter()
{
    _u16BaudRate = METER_CONNECTION_SERIAL_BAUD;
    _debug = false;

}



void Meter::connect(void)
{
    resetState();

    _node.begin(_u16BaudRate);

    _node.setDebug(_debug);

}

float Meter::getMostRecentFlowRate(void)
{
    return _meterState.flow_rate;
}

uint32_t Meter::getMostRecentAccumulation(void)
{
  return _meterState.accumulation;
}


void Meter::read(void)
{
    _ledController.startControl();


    _meterState.timestamp = millis();

    if (_debug){
      Serial.println("Reading flow rate");
    }
    readFlowRate();
    if (_debug){
      Serial.println("Reading accumulator");
    }
    readAccumulator();
    if (_debug){
      Serial.println("Accuulator read");
    }

    _ledController.stopControl();

    _lastReadMillis = millis();

}

blancett_data_t Meter::getMeterState()
{
  return _meterState;
}


/* _____PRIVATE FUNCTIONS____________________________________________________ */
/**
*/



void Meter::resetState(void)
{
    _meterState.accumulation = 0;
    _meterState.flow_rate = 0;
}


void Meter::readFlowRate()
{
    uint8_t result = modbusRead(MODBUS_ADDRESS_FLOWRATE_FLOAT, 2);


    if (_debug){
      Serial.println("Modbus read complete");
    }

    if (result == _node.ku8MBSuccess){
        _meterState.flow_rate = _node.realLatestDataRead;
        //_meterState.flow_rate = _node.u32LatestDataRead;
    } else {

      if (_debug){
        Serial.printlnf("Modbus failed: %i", result);
      }
    }

    if (_debug){
      Serial.println("Flow rate captured");
    }
}

void Meter::readAccumulator()
{
    uint8_t result = modbusRead(MODBUS_ADDRESS_ACCUMULATOR_FLOAT, 2);

    if (_debug){
      Serial.println("Modbus read complete");
    }

    if (result == _node.ku8MBSuccess){
        _meterState.accumulation = _node.realLatestDataRead;
    } else {
      if (_debug){
        Serial.printlnf("Modbus failed: %i", result);
      }
    }

    if (_debug){
      Serial.println("Accumulator captured");
    }
}

// void Meter::readAccumulator()
// {
//     uint8_t result = modbusRead(MODBUS_ADDRESS_ACCUMULATOR, 2);

//     if (_debug){
//       Serial.println("Modbus read complete");
//     }

//     if (result == _node.ku8MBSuccess){
//         _meterState.accumulation = _node.u32LatestDataRead;
//     } else {
//       if (_debug){
//         Serial.printlnf("Modbus failed: %i", result);
//       }
//     }

//     if (_debug){
//       Serial.println("Accumulator captured");
//     }
// }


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
    if (_debug){
      DEBUG_SERIAL_PORT.print("  ==> Response: ");
    }
    switch(result){
      case _node.ku8MBSuccess:
      {
        if (_debug){
            DEBUG_SERIAL_PORT.println("ku8MBSuccess");
          }

            _ledController.ledDebugCode(DebugCodeGreen,1,DurationMedium);
      }
      break;
      case _node.ku8MBInvalidSlaveID:
      {
        if (_debug){
          DEBUG_SERIAL_PORT.println("ku8MBInvalidSlaveID");
        }

          _ledController.ledDebugCode(DebugCodeYellow,1,DurationMedium);
      }
      break;
      case _node.ku8MBInvalidFunction:
      {
        if (_debug){
          DEBUG_SERIAL_PORT.println("ku8MBInvalidFunction");
        }

          _ledController.ledDebugCode(DebugCodeYellow,2,DurationMedium);
      }
      break;
      case _node.ku8MBResponseTimedOut:
      {
        if (_debug){
          DEBUG_SERIAL_PORT.println("ku8MBResponseTimedOut");
        }

          _ledController.ledDebugCode(DebugCodeYellow,3,DurationMedium);
      }
      break;
      case _node.ku8MBInvalidCRC:
      {
        if (_debug){
          DEBUG_SERIAL_PORT.println("ku8MBInvalidCRC");
        }

          _ledController.ledDebugCode(DebugCodeYellow,4,DurationMedium);
      }
      break;
    }

    return result;
}
