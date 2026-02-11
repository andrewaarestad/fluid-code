
#ifndef BYTE_PARSING_H
#define BYTE_PARSING_H

#include <stdint.h>


int16_t makeInt16(uint8_t msb, uint8_t lsb);
uint16_t makeUint16(uint8_t msb, uint8_t lsb);
int32_t makeInt32(uint8_t msb, uint8_t byte2, uint8_t byte1, uint8_t lsb);
uint64_t makeUint64(uint8_t msb, uint8_t byte6, uint8_t byte5, uint8_t byte4, uint8_t byte3, uint8_t byte2, uint8_t byte1, uint8_t lsb);


#endif
