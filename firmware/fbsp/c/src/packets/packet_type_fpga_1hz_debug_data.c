#include "packet_type_fpga_1hz_debug_data.h"

#include "packet_utils.h"
#include "packet_defines.h"

void packet_type_fpga_1hz_debug_data_parse(uint8_t *raw_body, packet_type_fpga_1hz_debug_data_body_t *parsed_body)
{
	parsed_body->timestamp = packet_utils_unpack_uint64_little(&raw_body[0]);
	parsed_body->measurement_count = packet_utils_unpack_uint16_little(&raw_body[8]);
	parsed_body->phase_angle = packet_utils_unpack_float_little(&raw_body[10]);
	parsed_body->flow_gpm = packet_utils_unpack_float_little(&raw_body[14]);
	parsed_body->unscaled_flow = packet_utils_unpack_float_little(&raw_body[18]);
	parsed_body->uncorrected_flow = packet_utils_unpack_float_little(&raw_body[22]);
	parsed_body->adjusted_flow = packet_utils_unpack_float_little(&raw_body[26]);
	parsed_body->signal_magnitude = packet_utils_unpack_uint32_little(&raw_body[30]);
	parsed_body->peak_index = packet_utils_unpack_uint32_little(&raw_body[34]);
	parsed_body->peak_value = packet_utils_unpack_uint32_little(&raw_body[38]);
	parsed_body->phase_bias_estimate = packet_utils_unpack_float_little(&raw_body[42]);
	parsed_body->zero_point_estimate = packet_utils_unpack_float_little(&raw_body[46]);
	parsed_body->sample_accumulated_value = packet_utils_unpack_uint32_little(&raw_body[50]);
}



static int fill_packet_body(packet_type_fpga_1hz_debug_data_body_t *data, uint8_t *buffer)
{
    packet_utils_fill_uint64_little(&buffer[PACKET_HEADER_LENGTH], data->timestamp);
    packet_utils_fill_uint16_little(&buffer[PACKET_HEADER_LENGTH + 8], data->measurement_count);
    packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 10], data->phase_angle);
    packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 14], data->flow_gpm);
    packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 18], data->unscaled_flow);
    packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 22], data->uncorrected_flow);
    packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 26], data->adjusted_flow);
    packet_utils_fill_uint32_little(&buffer[PACKET_HEADER_LENGTH + 30], data->signal_magnitude);
    packet_utils_fill_uint32_little(&buffer[PACKET_HEADER_LENGTH + 34], data->peak_index);
    packet_utils_fill_uint32_little(&buffer[PACKET_HEADER_LENGTH + 38], data->peak_value);
    packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 42], data->phase_bias_estimate);
    packet_utils_fill_float_little(&buffer[PACKET_HEADER_LENGTH + 46], data->zero_point_estimate);
    packet_utils_fill_uint32_little(&buffer[PACKET_HEADER_LENGTH + 50], data->sample_accumulated_value);
    return 54;
}


void packet_type_fpga_1hz_debug_data_encode(packet_type_fpga_1hz_debug_data_body_t *data, uint8_t *buffer)
{
    int length = fill_packet_body(data, buffer);
    packet_utils_encode_header(buffer, PACKET_TYPE_FPGA_1HZ_DEBUG_DATA, length);
    packet_utils_append_crc(buffer, length);
}
