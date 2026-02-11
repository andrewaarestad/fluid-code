#include "packet_type_fpga_1hz_measurement_data.h"

#include "packet_utils.h"
#include "packet_defines.h"

void packet_type_fpga_1hz_measurement_data_parse(uint8_t *raw_body, packet_type_fpga_1hz_measurement_data_body_t *parsed_body)
{
	parsed_body->timestamp = packet_utils_unpack_uint64_little(&raw_body[0]);
	parsed_body->accumulation = packet_utils_unpack_uint32_little(&raw_body[8]);
	parsed_body->flow_gpm = packet_utils_unpack_float_little(&raw_body[12]);
	parsed_body->signal_strength = packet_utils_unpack_uint32_little(&raw_body[16]);
	parsed_body->temperature = packet_utils_unpack_float_little(&raw_body[20]);
}

static int fill_packet_body(packet_type_fpga_1hz_measurement_data_body_t *data, uint8_t *buffer)
{
	packet_utils_fill_uint64_little(&buffer[PACKET_HEADER_LENGTH], data->timestamp);
	packet_utils_fill_uint32_little(&buffer[PACKET_HEADER_LENGTH + 8], data->accumulation);
	packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 12], data->flow_gpm);
	packet_utils_fill_uint32_little(&buffer[PACKET_HEADER_LENGTH + 16], data->signal_strength);
	packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 20], data->temperature);
    return 24;
}

void packet_type_fpga_1hz_measurement_data_encode(packet_type_fpga_1hz_measurement_data_body_t *data, uint8_t *buffer)
{
	int length = fill_packet_body(data, buffer);
	packet_utils_encode_header(buffer, PACKET_TYPE_FPGA_1HZ_MEASUREMENT_DATA, length);
	packet_utils_append_crc(buffer, length);
}

