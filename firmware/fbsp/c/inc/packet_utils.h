#ifndef PACKET_UTILS_H
#define PACKET_UTILS_H

#include <stdint.h>

#if defined (__cplusplus)
extern "C" {
#endif

void packet_utils_append_crc(uint8_t *packet_buffer, uint16_t body_length);
void packet_utils_encode_header(uint8_t *buffer, uint16_t packet_type, uint16_t body_length);
void packet_utils_fill_uint16_little(uint8_t *buffer, uint16_t value);
void packet_utils_fill_float_little(uint8_t *buffer, float value);
void packet_utils_fill_double_little(uint8_t *buffer, double value);
void packet_utils_fill_uint32_little(uint8_t *buffer, uint32_t value);
void packet_utils_fill_uint64_little(uint8_t *buffer, uint64_t value);
void packet_utils_fill_int_little(uint8_t *buffer, int value);

uint16_t packet_utils_unpack_uint16_little(uint8_t *buffer);
uint32_t packet_utils_unpack_uint32_little(uint8_t *buffer);
uint64_t packet_utils_unpack_uint64_little(uint8_t *buffer);
float packet_utils_unpack_float_little(uint8_t *buffer);
double packet_utils_unpack_double_little(uint8_t *buffer);

uint16_t packet_utils_crc16(uint8_t *data_p, uint16_t length);

#if defined (__cplusplus)
}
#endif

#endif
