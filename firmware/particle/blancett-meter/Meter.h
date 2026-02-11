#ifndef Meter_h
#define Meter_h

#include <stdbool.h>
#include "ModbusMaster.h"
#include "LedController.h"



typedef struct {
    double timestamp;
    float flow_rate;
    float accumulation;

} blancett_data_t;

typedef struct {
    double timestamp;
    float raw_timestamp;
    float raw_flow_rate;
    float output_flow_rate;
    uint64_t accumulation;
    uint64_t signal_strength;
    uint8_t signal_strength_metric;
    uint16_t raw_temperature;
    uint16_t output_temperature;
} meter_readings_t;


#define DEBUG_SERIAL_PORT Serial

// Blancett settings
#define MODBUS_SLAVE_ID 0x01
// #define MODBUS_ADDRESS_FLOWRATE 40102
// #define MODBUS_ADDRESS_ACCUMULATOR 40106
#define MODBUS_ADDRESS_FLOWRATE_INT 101
#define MODBUS_ADDRESS_FLOWRATE_FLOAT 201
#define MODBUS_ADDRESS_ACCUMULATOR 105
#define MODBUS_ADDRESS_ACCUMULATOR_FLOAT 205


#define METER_CONNECTION_SERIAL_PORT Serial1
#define METER_CONNECTION_SERIAL_PORT_NUMBER 1
#define METER_CONNECTION_SERIAL_BAUD 9600


/* _____CLASS DEFINITIONS____________________________________________________ */
/**
*/
class Meter
{
  public:
    Meter();

    void connect(void);
    void read(void);
    float getMostRecentFlowRate(void);
    uint32_t getMostRecentAccumulation(void);

    blancett_data_t getMeterState();

  private:

      bool _debug;
      uint16_t _u16BaudRate;
      blancett_data_t _meterState;
      uint32_t _modbusTxCounter = 0;
      uint64_t _lastReadMillis = 0;


      LedController _ledController;

      void resetState(void);
      void readFlowRate();
      void readAccumulator();
      uint8_t modbusRead(int register, int length);


};


#endif
