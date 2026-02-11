#include "../../inc/packet_type_fpga_raw_signal_data.h"

#include "packet_utils.h"
#include "packet_defines.h"


// void packet_type_fpga_signal_data_parse(uint8_t *raw_body, packet_type_fpga_1hz_debug_data_body_t *parsed_body)
// {
//     parsed_body->timestamp = packet_utils_unpack_uint64_little(&raw_body[0]);
//     parsed_body->measurement_count = packet_utils_unpack_uint16_little(&raw_body[8]);
//     parsed_body->phase_angle = packet_utils_unpack_float_little(&raw_body[10]);
//     parsed_body->flow_gpm = packet_utils_unpack_float_little(&raw_body[14]);
//     parsed_body->unscaled_flow = packet_utils_unpack_float_little(&raw_body[18]);
//     parsed_body->uncorrected_flow = packet_utils_unpack_float_little(&raw_body[22]);
//     parsed_body->adjusted_flow = packet_utils_unpack_float_little(&raw_body[26]);
//     parsed_body->signal_magnitude = packet_utils_unpack_uint32_little(&raw_body[30]);
//     parsed_body->peak_index = packet_utils_unpack_uint32_little(&raw_body[34]);
//     parsed_body->peak_value = packet_utils_unpack_uint32_little(&raw_body[38]);
//     parsed_body->phase_bias_estimate = packet_utils_unpack_float_little(&raw_body[42]);
//     parsed_body->zero_point_estimate = packet_utils_unpack_float_little(&raw_body[46]);
//     parsed_body->sample_accumulated_value = packet_utils_unpack_uint32_little(&raw_body[50]);
// }

// TODO: MOVE THESE TO BE CONFIGURABLE...
 #define UPSTREAM_DATA_WINDOW_START_INDEX 0
 #define UPSTREAM_DATA_WINDOW_STOP_INDEX 4049
 #define DOWNSTREAM_DATA_WINDOW_START_INDEX 0
 #define DOWNSTREAM_DATA_WINDOW_STOP_INDEX 0

 static int fill_packet_body(uint64_t timestamp, int *upstream_data, int *downstream_data, uint8_t *buffer)
 {
    int ii, bufferIdx;

    int upstreamCount = UPSTREAM_DATA_WINDOW_STOP_INDEX - UPSTREAM_DATA_WINDOW_START_INDEX + 1;
    int downstreamCount = DOWNSTREAM_DATA_WINDOW_STOP_INDEX - DOWNSTREAM_DATA_WINDOW_START_INDEX + 1;

    // int *upstreamData = meter_state_get_upstream_accumulation_buffer();
    // int *downstreamData = meter_state_get_downstream_accumulation_buffer();

    packet_utils_fill_uint64_little(&buffer[PACKET_HEADER_LENGTH], timestamp);
    packet_utils_fill_uint16_little(&buffer[PACKET_HEADER_LENGTH + 8], UPSTREAM_DATA_WINDOW_START_INDEX);
    packet_utils_fill_uint16_little(&buffer[PACKET_HEADER_LENGTH + 10], DOWNSTREAM_DATA_WINDOW_START_INDEX);
    packet_utils_fill_uint16_little(&buffer[PACKET_HEADER_LENGTH + 12], upstreamCount);
    packet_utils_fill_uint16_little(&buffer[PACKET_HEADER_LENGTH + 14], downstreamCount);
    buffer[PACKET_HEADER_LENGTH + 16] = sizeof(int);
    buffer[PACKET_HEADER_LENGTH + 17] = 0;

    bufferIdx = 18;
    for (ii=UPSTREAM_DATA_WINDOW_START_INDEX; ii<UPSTREAM_DATA_WINDOW_STOP_INDEX; ii++) {
    	packet_utils_fill_int_little(&buffer[PACKET_HEADER_LENGTH + bufferIdx], upstream_data[ii]);
        bufferIdx += sizeof(int);
    }
    for (ii=DOWNSTREAM_DATA_WINDOW_START_INDEX; ii<DOWNSTREAM_DATA_WINDOW_STOP_INDEX; ii++) {
    	packet_utils_fill_int_little(&buffer[PACKET_HEADER_LENGTH + bufferIdx], downstream_data[ii]);
        bufferIdx += sizeof(int);
    }

    return 16 + upstreamCount + downstreamCount;

 }

void packet_type_fpga_raw_signal_data_encode(uint64_t timestamp, int *upstream_data, int *downstream_data, uint8_t *buffer)
{
    int length = fill_packet_body(timestamp, upstream_data, downstream_data, buffer);
    packet_utils_encode_header(buffer, PACKET_TYPE_FPGA_RAW_SIGNAL_DATA, length);
    packet_utils_append_crc(buffer, length);
}
