#ifndef Meter_h
#define Meter_h

#include <stdbool.h>
#include "ModbusMaster.h"
#include "LedController.h"

typedef enum {
    MeterErrorNoReceivedSignal                  = 0x0001,
    MeterErrorLowReceivedSignal                 = 0x0002,
    MeterErrorPoorReceivedSignal                = 0x0004,
    MeterErrorPipeEmpty                         = 0x0008,
    MeterErrorHardwareFailure                   = 0x0010,
    MeterErrorReceivingCircuitsGainInAdjusting  = 0x0020,
    MeterErrorFrequencyOverFlow                 = 0x0040,
    MeterErrorLoopCurrentOverFlow               = 0x0080,
    MeterErrorRamChecksumError                  = 0x0100,
    MeterErrorMainClockOrTimerClockError        = 0x0200,
    MeterErrorParametersChecksumError           = 0x0400,
    MeterErrorROMChecksumError                  = 0x0800,
    MeterErrorTemperatureCircuitsError          = 0x1000,
    MeterErrorReserved                          = 0x2000,
    MeterErrorInternalTimerOverflow             = 0x4000,
    MeterErrorAnalogInputOverRange              = 0x8000
} meter_error_enum_t;

typedef struct {
    float flow_rate;
    uint32_t accumulation;
    uint16_t raw_error_bits;
    uint8_t signal_quality;
    float inner_diameter;

} meter_state_t;


#define DEBUG_SERIAL_PORT Serial

// EUF4315 settings
#define MODBUS_SLAVE_ID 88
#define MODBUS_ADDRESS_FLOWRATE 0x0
#define MODBUS_ADDRESS_ACCUMULATOR 0x1E
#define MODBUS_ADDRESS_ERROR_STATE 0x48             // TODO: What is the right address for EUF?
#define MODBUS_ADDRESS_SIGNAL_STRENGTH 92           // TODO: What is the right address for EUF?
#define MODBUS_ADDRESS_INNER_DIAMETER 221           // TODO: What is the right address for EUF?

// TDS1000 settings - I think these are wrong
//#define MODBUS_SLAVE_ID 01
//#define MODBUS_ADDRESS_FLOWRATE 0x0
//#define MODBUS_ADDRESS_ACCUMULATOR 0x1E
//#define MODBUS_ADDRESS_ERROR_STATE 0x48
//#define MODBUS_ADDRESS_SIGNAL_STRENGTH 92
//#define MODBUS_ADDRESS_INNER_DIAMETER 221

#define METER_CONNECTION_SERIAL_PORT Serial1
#define METER_CONNECTION_SERIAL_PORT_NUMBER 1
#define METER_CONNECTION_SERIAL_BAUD 9600


/* _____CLASS DEFINITIONS____________________________________________________ */
/**
*/
class Meter
{
  public:
    Meter(bool);

    bool isFake(void);
    void connect(void);
    void read(void);
    float getMostRecentFlowRate(void);
    uint32_t getMostRecentAccumulation(void);
    uint16_t getMostRecentErrorState(void);
    uint8_t getMostRecentSignalQuality(void);

  private:

      bool _isFake;
      uint16_t _u16BaudRate;
      meter_state_t _meterState;
      uint32_t _modbusTxCounter = 0;
      uint64_t _lastReadMillis = 0;
      bool _isFirstRead;

      float _currentFakeFlowRate = 0;
      uint8_t _currentFakeRateDurationInNumberOfReads = 1;


      LedController _ledController;

      void generateFakeData();
      void resetState(void);
      bool hasError(void);
      void readFlowRate();
      void readAccumulator();
      void readErrorState();
      void readSignalQuality();
      void readInnerDiameter();
      uint8_t modbusRead(int register, int length);


};


#endif
