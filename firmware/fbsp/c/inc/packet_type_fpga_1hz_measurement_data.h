
#ifndef APP_INC_PACKET_TYPE_FPGA_1HZ_MEASUREMENT_DATA_H_
#define APP_INC_PACKET_TYPE_FPGA_1HZ_MEASUREMENT_DATA_H_

#include <stdint.h>

typedef struct {
	uint64_t timestamp;
	uint32_t accumulation;
	float flow_gpm;
	uint32_t signal_strength;
	float temperature;
	uint32_t rxTimestamp;
} packet_type_fpga_1hz_measurement_data_body_t;


void packet_type_fpga_1hz_measurement_data_parse(uint8_t *raw_body, packet_type_fpga_1hz_measurement_data_body_t *parsed_body);
void packet_type_fpga_1hz_measurement_data_encode(packet_type_fpga_1hz_measurement_data_body_t *data, uint8_t *buffer);

#endif /* APP_INC_PACKET_TYPE_FPGA_1HZ_DATA_H_ */
