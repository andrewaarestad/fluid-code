#ifndef PACKET_TYPE_FPGA_RAW_SIGNAL_DATA_H
#define PACKET_TYPE_FPGA_RAW_SIGNAL_DATA_H

#include <stdint.h>


void packet_type_fpga_raw_signal_data_encode(uint64_t timestamp, int *upstream_data, int *downstream_data, uint8_t *buffer);

#endif
