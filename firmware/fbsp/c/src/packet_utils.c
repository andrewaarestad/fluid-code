#include "packet_utils.h"
#include "packet_defines.h"



static uint8_t _sequence = 0;


static uint8_t build_status_word()
{
	// TODO
	return 0;
}


void packet_utils_encode_header(uint8_t *buffer, uint16_t packet_type, uint16_t body_length)
{
	buffer[0] = PACKET_SOP;
	buffer[1] = (0xFF & packet_type);
	buffer[2] = (0xFF00 & packet_type) >> 8;
	buffer[3] = (0xFF & body_length);
	buffer[4] = (0xFF00 & body_length) >> 8;
	buffer[5] = _sequence++;
	buffer[6] = build_status_word();
	buffer[7] = 0;
	buffer[8] = 0;
	buffer[9] = 0;
}

void packet_utils_fill_uint16_little(uint8_t *buffer, uint16_t value)
{
	buffer[0] = (uint8_t)value;
	buffer[1] = (uint8_t)((0xFF00 & value) >> 8);
}

void packet_utils_fill_float_little(uint8_t *buffer, float value)
{
	// It's already stored little endian so we don't need to reverse byte order
	uint8_t *bytes = (uint8_t *)&value;
	buffer[0] = bytes[0];
	buffer[1] = bytes[1];
	buffer[2] = bytes[2];
	buffer[3] = bytes[3];
	//Serial.printlnf("Filled float bytes: %x %x %x %x", buffer[0], buffer[1], buffer[2], buffer[3]);
}

void packet_utils_fill_double_little(uint8_t *buffer, double value)
{
	// It's already stored little endian so we don't need to reverse byte order
	uint8_t *bytes = (uint8_t *)&value;
	buffer[0] = bytes[0];
	buffer[1] = bytes[1];
	buffer[2] = bytes[2];
	buffer[3] = bytes[3];
	buffer[4] = bytes[4];
	buffer[5] = bytes[5];
	buffer[6] = bytes[6];
	buffer[7] = bytes[7];
}

void packet_utils_fill_uint32_little(uint8_t *buffer, uint32_t value)
{
	buffer[0] = (uint8_t)value;
	buffer[1] = (uint8_t)((0xFF00 & value) >> 8);
	buffer[2] = (uint8_t)((0xFF0000 & value) >> 16);
	buffer[3] = (uint8_t)((0xFF000000 & value) >> 24);
}

void packet_utils_fill_uint64_little(uint8_t *buffer, uint64_t value)
{
	buffer[0] = (uint8_t)value;
	buffer[1] = (uint8_t)((0xFF00 & value) >> 8);
	buffer[2] = (uint8_t)((0xFF0000 & value) >> 16);
	buffer[3] = (uint8_t)((0xFF000000 & value) >> 24);
	buffer[4] = (uint8_t)((0xFF00000000 & value) >> 32);
	buffer[5] = (uint8_t)((0xFF0000000000 & value) >> 40);
	buffer[6] = (uint8_t)((0xFF000000000000 & value) >> 48);
	buffer[7] = (uint8_t)((0xFF00000000000000 & value) >> 56);
}

void packet_utils_fill_int_little(uint8_t *buffer, int value)
{
	buffer[0] = (uint8_t)value;
	buffer[1] = (uint8_t)((0xFF00 & value) >> 8);
	buffer[2] = (uint8_t)((0xFF0000 & value) >> 16);
	buffer[3] = (uint8_t)((0xFF000000 & value) >> 24);
}

uint16_t packet_utils_unpack_uint16_little(uint8_t *buffer)
{
	uint16_t value = buffer[0];
	value += (uint16_t)buffer[1] << 8;
	return value;
}

uint32_t packet_utils_unpack_uint32_little(uint8_t *buffer)
{
	uint32_t value = buffer[0];
	value += (uint32_t)buffer[1] << 8;
	value += (uint32_t)buffer[2] << 16;
	value += (uint32_t)buffer[3] << 24;
	return value;
}

uint64_t packet_utils_unpack_uint64_little(uint8_t *buffer)
{
	uint64_t value = buffer[0];
	value += (uint64_t)buffer[1] << 8;
	value += (uint64_t)buffer[2] << 16;
	value += (uint64_t)buffer[3] << 24;
	value += (uint64_t)buffer[4] << 32;
	value += (uint64_t)buffer[5] << 40;
	value += (uint64_t)buffer[6] << 48;
	value += (uint64_t)buffer[7] << 56;
	return value;
}

float packet_utils_unpack_float_little(uint8_t *buffer)
{
	return *(float *)buffer;
}

double packet_utils_unpack_double_little(uint8_t *buffer)
{
	return *(double *)buffer;
}

/**
 * Append a 16-bit CRC to the end of a body buffer.
 */
void packet_utils_append_crc(uint8_t *packet_buffer, uint16_t body_length)
{
	uint16_t crc = packet_utils_crc16(&packet_buffer[PACKET_HEADER_LENGTH], body_length);

	packet_utils_fill_uint16_little(&packet_buffer[PACKET_HEADER_LENGTH + body_length], crc);
}


#define POLY 0x8408
/*
//                                      16   12   5
// this is the CCITT CRC 16 polynomial X  + X  + X  + 1.
// This works out to be 0x1021, but the way the algorithm works
// lets us use 0x8408 (the reverse of the bit pattern).  The high
// bit is always assumed to be set, thus we only use 16 bits to
// represent the 17 bit value.
*/

uint16_t packet_utils_crc16(uint8_t *data_p, uint16_t length)
{
      uint8_t i;
      uint32_t data;
      uint32_t crc = 0xffff;

      if (length == 0)
            return (~crc);

      do
      {
            for (i=0, data=(unsigned int)0xff & *data_p++;
                 i < 8;
                 i++, data >>= 1)
            {
                  if ((crc & 0x0001) ^ (data & 0x0001))
                        crc = (crc >> 1) ^ POLY;
                  else  crc >>= 1;
            }
      } while (--length);

      crc = ~crc;
      data = crc;
      crc = (crc << 8) | (data >> 8 & 0xff);

      return (crc);
}


