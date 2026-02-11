/*
 * packet_type_fpga_1hz_debug_data.h
 *
 *  Created on: Oct 7, 2018
 *      Author: andrew
 */

#ifndef APP_INC_PACKET_TYPE_FPGA_1HZ_DEBUG_DATA_H_
#define APP_INC_PACKET_TYPE_FPGA_1HZ_DEBUG_DATA_H_

#include <stdint.h>

typedef struct {
	uint64_t timestamp;
	uint16_t measurement_count;
	float phase_angle;
	float flow_gpm;
	float unscaled_flow;
	float uncorrected_flow;
	float adjusted_flow;
	uint32_t signal_magnitude;
	uint32_t peak_index;
	uint32_t peak_value;
	float phase_bias_estimate;
	float zero_point_estimate;
	uint32_t sample_accumulated_value;
	uint32_t rxTimestamp;
} packet_type_fpga_1hz_debug_data_body_t;


void packet_type_fpga_1hz_debug_data_parse(uint8_t *raw_body, packet_type_fpga_1hz_debug_data_body_t *parsed_body);
void packet_type_fpga_1hz_debug_data_encode(packet_type_fpga_1hz_debug_data_body_t *data, uint8_t *buffer);


#endif /* APP_INC_PACKET_TYPE_FPGA_1HZ_DEBUG_DATA_H_ */
