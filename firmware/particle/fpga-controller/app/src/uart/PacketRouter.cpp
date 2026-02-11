#include "PacketRouter.h"
#include "application.h"
#include "fbsp.h"

#include "FpgaSrecController.h"
#include "FpgaRuntimeController.h"
#include "FluidLogging.h"
#include "FpgaBootController.h"
#include "FpgaSerialInterface.h"

typedef struct {
	uint8_t ack_buffer[20];
} packet_router_local_t;

static packet_router_local_t _local;

static bool should_accept_command(packet_header_t *header)
{
	bool packetAccepted = false;
	switch (header->type) {

	case PACKET_TYPE_BOOTLOADER_HEARTBEAT:

		packetAccepted = FpgaBootController::readyToBootSrec();

//		LOG_INFO("Forcing FPGA Flash SREC boot.");
//		packetAccepted = false;

		if (!packetAccepted) {
			LOG_INFO("Nacking heartbeat packet.");
		}
		break;

	case PACKET_TYPE_BOOTLOADER_BOOT_COMPLETE:
	case PACKET_TYPE_FPGA_1HZ_MEASUREMENT_DATA:
	case PACKET_TYPE_FPGA_RAW_SIGNAL_DATA:

		packetAccepted = true;
		break;
	}

	return packetAccepted;
}

void process_command(packet_header_t *header, uint8_t *body)
{
	LOG_INFO("Command packet received: %i, seq=%i", header->type, header->sequence);
	bool packetAccepted = false;

	if (packet_utils_status_word_is_response_requested(header)) {
		if (packetAccepted) {
		    int length = packet_utils_build_ack(header, _local.ack_buffer);
		    FpgaSerialInterface::sendBytes(_local.ack_buffer, length);
		} else {
		    int length = packet_utils_build_nack(header, _local.ack_buffer, false, true);
		    FpgaSerialInterface::sendBytes(_local.ack_buffer, length);
		}
	}

	if (packetAccepted) {
		switch (header->type) {

		case PACKET_TYPE_BOOTLOADER_HEARTBEAT:

			LOG_INFO("Bootloader heartbeat received");

	//		packet_type_bootloader_heartbeat_body_t parsedBodyHeartbeat;
	//		packet_type_bootloader_heartbeat_parse(body, &parsedBodyHeartbeat);
	//
	//		parsedBodyHeartbeat.rxTimestamp = Time.now();

			FpgaBootController::heartbeatPacketReceived();

			break;

		case PACKET_TYPE_BOOTLOADER_BOOT_COMPLETE:

			LOG_INFO("Boot complete packet received.");
			FpgaBootController::bootloaderBootCompletePacketReceived();

			break;


		case PACKET_TYPE_FPGA_1HZ_MEASUREMENT_DATA:

//			LOG_INFO("FPGA 1 Hz measurement packet");

			packet_type_fpga_1hz_measurement_data_body_t parsedBody1hzMeasurementData;
			packet_type_fpga_1hz_measurement_data_parse(body, &parsedBody1hzMeasurementData);

			parsedBody1hzMeasurementData.rxTimestamp = Time.now();

			FpgaRuntimeController::fpgaMeasurementsPacketReceived(&parsedBody1hzMeasurementData, header, body);

			break;

		case PACKET_TYPE_FPGA_RAW_SIGNAL_DATA:
			LOG_INFO("TODO: FPGA raw signal data received");

			break;


		default:

			LOG_INFO("Unhandled command packet of type: %i", header->type);

			break;

		}

	}




}

void process_response(packet_header_t *header, uint8_t *body)
{
//	LOG_INFO("Response packet type %i received: seq=%i", header->type, header->sequence);
	switch (header->type) {

	case PACKET_TYPE_BOOTLOADER_SREC_DATA:

		FpgaSrecController::srecResponsePacketReceived(header);

		break;



	default:

		LOG_INFO("Unexpected response packet type %i received: seq=%i", header->type, header->sequence);

		break;


	}

}

void PacketRouter::packetReceived(packet_header_t *header, uint8_t *body)
{
	LOG_INFO("PacketRouter::packetReceived() %i", header->sequence);

	if (packet_utils_status_word_is_cmd(header)) {
		process_command(header, body);
	} else {
		process_response(header, body);
	}

}
