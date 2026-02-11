
#include <stdint.h>

int16_t makeInt16(uint8_t msb, uint8_t lsb)
{
    uint16_t unsignedValue = (msb << 8) + lsb;
    if (unsignedValue > 0x7FFF) {
        return -(0x10000 - unsignedValue);
    } else {
        return unsignedValue;
    }
}

uint16_t makeUint16(uint8_t msb, uint8_t lsb)
{
    uint16_t unsignedValue = (msb << 8) + lsb;
    return unsignedValue;
}

int32_t makeInt32(uint8_t msb, uint8_t byte2, uint8_t byte1, uint8_t lsb)
{
    uint32_t unsignedValue = (msb << 24) + (byte2 << 16) + (byte1 << 8) + lsb;
    if (unsignedValue > 0x7FFFFFFF) {
        long converted = 0x100000000 - unsignedValue;
        return -(int32_t)converted;
    } else {
        return unsignedValue;
    }
}

uint64_t makeUint64(uint8_t msb, uint8_t byte6, uint8_t byte5, uint8_t byte4, uint8_t byte3, uint8_t byte2, uint8_t byte1, uint8_t lsb)
{
  uint64_t unsignedValue = ((uint64_t)msb << 56) + ((uint64_t)byte6 << 48) + ((uint64_t)byte5 << 40) + ((uint64_t)byte4 << 32) + ((uint64_t)byte3 << 24) + ((uint64_t)byte2 << 16) + ((uint64_t)byte1 << 8) + (uint64_t)lsb;
  return unsignedValue;
}
