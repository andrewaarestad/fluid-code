#include "packet_handler.h"

static void packet_handler_process_fpga_serial_output_configuration(packet_header_t *header, uint8_t *bodyBuffer)
{
	// TODO: Handle packet
}

void packet_handler_handle_valid_packet(packet_header_t *header, uint8_t *bodyBuffer)
{
	switch (header->type) {
		case PACKET_TYPE_FPGA_SERIAL_OUTPUT_CONFIGURATION:
			packet_handler_process_fpga_serial_output_configuration(header, bodyBuffer);
			break;

		default:
			// Warn about packet not processed
			break;
	}
}