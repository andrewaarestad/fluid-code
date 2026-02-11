#ifndef PACKET_DEFINES_H
#define PACKET_DEFINES_H

#include <stdbool.h>
#include <stdint.h>

typedef struct {
	uint8_t sop;
	uint16_t type;
	uint16_t length;
	uint8_t sequence;
	uint8_t status_word;
	bool valid;
} packet_header_t;

typedef enum {
	PACKET_TYPE_SINGLE_METER_READINGS = 1,
	PACKET_TYPE_EXTENDED_SINGLE_METER_READINGS = 2,
	PACKET_TYPE_BOOTLOADER_SREC_DATA = 3,
	PACKET_TYPE_BOOTLOADER_HEARTBEAT = 4,
	PACKET_TYPE_FPGA_1HZ_DEBUG_DATA = 5,
	PACKET_TYPE_FPGA_RAW_SIGNAL_DATA = 6,
	PACKET_TYPE_FPGA_1HZ_MEASUREMENT_DATA = 7,
	PACKET_TYPE_FPGA_SERIAL_OUTPUT_CONFIGURATION = 8
} packet_type_enum_t;



#define PACKET_SOP 0x8B
#define PACKET_HEADER_LENGTH 10
#define CRC_LENGTH 2



#endif
