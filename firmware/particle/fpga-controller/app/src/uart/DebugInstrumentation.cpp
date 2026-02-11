#include "DebugInstrumentation.h"
#include "FluidLogging.h"


void DebugInstrumentation::instrumentMeasurements(meter_readings_t *readings)
{

	uint32_t freemem = System.freeMemory();

	FluidLogging::data("1,%i,%s,%s,%s,%i,%s,%s,%s,%i,%i,%i,%i",
			freemem,
			Particle.deviceID().c_str(),
			String(readings->raw_timestamp,2).c_str(),
			String(readings->timestamp,2).c_str(),
			readings->version,
			String(readings->raw_flow_rate,2).c_str(),
			String(readings->output_flow_rate,2).c_str(),
			String(((float)readings->accumulation) / 0x100,2).c_str(),
			(uint32_t)readings->signal_strength,
			(uint32_t)readings->signal_strength_metric,
			readings->raw_temperature,
			readings->output_temperature);


}

void DebugInstrumentation::instrumentFpgaMeasurements(packet_type_fpga_1hz_measurement_data_body_t *packet)
{
	uint32_t freemem = System.freeMemory();

	FluidLogging::data("3,%i,%s,%i,%i,%s,%i,%i,%s",
			freemem,
			Particle.deviceID().c_str(),
			(uint32_t)(packet->timestamp),
			packet->rxTimestamp,
			String(packet->flow_gpm,2).c_str(),
			packet->accumulation,
			packet->signal_strength,
			String(packet->temperature,2).c_str());
}
