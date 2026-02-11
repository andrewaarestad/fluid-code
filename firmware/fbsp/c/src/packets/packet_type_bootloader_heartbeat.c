#include "packet_type_bootloader_heartbeat.h"
#include "packet_utils.h"
#include "packet_defines.h"

void packet_type_bootloader_heartbeat_parse(uint8_t *raw_body, packet_type_heartbeat_body_t *parsed_body)
{
	parsed_body->fpga_image_version = packet_utils_unpack_uint16_little(&raw_body[0]);
	parsed_body->fpga_bootloader_version = packet_utils_unpack_uint16_little(&raw_body[2]);

}

 static int fill_packet_body(uint16_t fpga_version, uint16_t bootloader_version, uint8_t *buffer)
 {
	packet_utils_fill_uint16_little(&buffer[PACKET_HEADER_LENGTH], fpga_version);
	packet_utils_fill_uint16_little(&buffer[PACKET_HEADER_LENGTH], bootloader_version);
	return 4;
 }

void packet_type_bootloader_heartbeat_encode(uint16_t fpga_version, uint16_t bootloader_version, uint8_t *buffer)
{
    int length = fill_packet_body(fpga_version, bootloader_version, buffer);
    packet_utils_encode_header(buffer, PACKET_TYPE_BOOTLOADER_HEARTBEAT, length);
    packet_utils_append_crc(buffer, length);
}
