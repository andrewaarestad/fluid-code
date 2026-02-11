#ifndef Meter_h
#define Meter_h

#include "application.h"
#include <stdbool.h>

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
    uint8_t version;
    uint32_t p1_read_timestamp;
} meter_readings_t;


#include "FlashTypes.h"


/* _____CLASS DEFINITIONS____________________________________________________ */
/**
*/
class FpgaSpiInterface
{
  public:

    static void connect();
    static void read(meter_readings_t *readings);
    static void syncTime();
    static bool isTimeSynced();

    static void connectBootSpi();
    static void disconnectBootSpi();
    static void transferBootByte(uint8_t bootByte);

  private:

      static void postProcess(meter_readings_t *readings);
      static void generateFakeData(meter_readings_t *readings);
      static void verifyConnectivity();

      static float parseTimestamp(uint8_t *bytes);
      static float parseFlowRate(uint8_t *bytes);
      static uint64_t parseAccumulation(uint8_t *bytes);
      static uint16_t parseTemperature(uint8_t *bytes);
      static uint64_t parseSignalStrength(uint8_t *bytes);
      static uint8_t parseVersion(uint8_t *bytes);

      static void latchMeasurements();
      static void resumeMeasurements();

};


#endif
