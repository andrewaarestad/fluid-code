
#include "FpgaRuntimeController.h"

#include "FpgaSpiInterface.h"
#include "TcpStreamer.h"
#include "DataBuffer.h"
#include "Scheduler.h"
#include "DebugInstrumentation.h"
#include "FluidLogging.h"

//meter_readings_t meter_readings;


void FpgaRuntimeController::fpgaReady()
{

	LOG_INFO("FpgaRuntimeController: FPGA Ready!");
}

void FpgaRuntimeController::fpgaMeasurementsPacketReceived(packet_type_fpga_1hz_measurement_data_body_t *packet, packet_header_t *header, uint8_t *body)
{
//	LOG_INFO("FpgaRuntimeController: fpgaMeasurementsPacketReceived()");
	//	if (Scheduler::shouldSyncMeterTime() || !FpgaInterface::isTimeSynced()){
	//		Scheduler::didSyncMeterTime();
	//
	//		FpgaInterface::syncTime();
	//	}



	DebugInstrumentation::instrumentFpgaMeasurements(packet);

	DataBuffer::pushFpgaMeasurements(packet);

	// Also forward it out the tcp streamer port
	TcpStreamer::forwardPacket(header, body);
}
