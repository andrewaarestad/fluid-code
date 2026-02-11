

#ifndef APP_INC_PACKET_TYPE_BOOTLOADER_HEARTBEAT_H_
#define APP_INC_PACKET_TYPE_BOOTLOADER_HEARTBEAT_H_

#include <stdint.h>

typedef struct {
	uint16_t fpga_image_version;
	uint16_t fpga_bootloader_version;
	uint32_t rxTimestamp;
} packet_type_heartbeat_body_t;

void packet_type_bootloader_heartbeat_parse(uint8_t *raw_body, packet_type_heartbeat_body_t *parsed_body);
void packet_type_bootloader_heartbeat_encode(uint16_t fpga_version, uint16_t bootloader_version, uint8_t *buffer);

#endif /* APP_INC_PACKET_TYPE_BOOTLOADER_HEARTBEAT_H_ */
