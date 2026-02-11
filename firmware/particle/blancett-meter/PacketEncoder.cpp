/*
 * PacketEncoder.cpp
 *
 *  Packet Format
 *
 *
 *	HEADER:
 *
 *	1: SOP byte (0x8B)
 *	2: packet type
 *	3: packet body length 16-bit LSB
 *	4: packet body length 16-bit MSB
 *	5: sequence
 *	6: reserved
 *
 *
 *	BODY: Packet-defined bytes
 *
 *
 *	CRC: 16-bit CCITT
 *
 *
 *
 *
 *
 *	Packet Types:
 *
 *	Packet Type 1: Single Meter Readings
 *
 *	1: Timestamp
 *	5: Flow Rate
 *	9: Accumulator Value
 *	14: Temperature
 *	16: Signal Strength Metric
 *	17: CRC
 *
 *
 *	Packet Type 2: Extended Single Meter Readings
 *
 *	1: Timestamp
 *	5: Flow Rate
 *	9: Accumulator Value
 *	14: Temperature
 *	16: Signal Strength Metric
 *	17: Raw Flow Rate
 *	21: Raw Temperature
 *	23: Raw Signal Strength
 *	28: CRC
 *
 * Packet Type 3: Blancett Meter Readings
 *
 */

#include "PacketEncoder.h"


#define PACKET_TYPE_SINGLE_METER_READINGS 1
#define PACKET_TYPE_EXTENDED_SINGLE_METER_READINGS 2
#define PACKET_TYPE_BLANCETT_METER_READINGS 3

#define PACKET_SOP 0x8B
#define HEADER_LENGTH 6
#define CRC_LENGTH 2

#define BODY_LENGTH_SINGLE_METER_READINGS 19
#define BODY_LENGTH_EXTENDED_SINGLE_METER_READINGS 33
#define BODY_LENGTH_BLANCETT_METER_READINGS 16


static uint8_t _sequence = 0;
static uint16_t crc16(uint8_t *data_p, uint16_t length);



void encode_header(uint8_t *buffer, uint8_t packet_type, uint16_t body_length)
{
	buffer[0] = PACKET_SOP;
	buffer[1] = packet_type;
	buffer[2] = (0xFF & body_length);
	buffer[3] = (0xFF00 & body_length) >> 8;
	buffer[4] = _sequence++;
}

void fill_uint16_little(uint8_t *buffer, uint16_t value)
{
	buffer[0] = (uint8_t)value;
	buffer[1] = (uint8_t)((0xFF00 & value) >> 8);
}

void fill_float_little(uint8_t *buffer, float value)
{
	// It's already stored little endian so we don't need to reverse byte order
	uint8_t *bytes = (uint8_t *)&value;
	buffer[0] = bytes[0];
	buffer[1] = bytes[1];
	buffer[2] = bytes[2];
	buffer[3] = bytes[3];
	//DEBUG_SERIAL_PORT.printlnf("Filled float bytes: %x %x %x %x", buffer[0], buffer[1], buffer[2], buffer[3]);
}

void fill_double_little(uint8_t *buffer, double value)
{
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

void fill_uint32_little(uint8_t *buffer, uint32_t value)
{
	buffer[0] = (uint8_t)value;
	buffer[1] = (uint8_t)((0xFF00 & value) >> 8);
	buffer[2] = (uint8_t)((0xFF0000 & value) >> 16);
	buffer[3] = (uint8_t)((0xFF000000 & value) >> 24);
}

void fill_uint64_little(uint8_t *buffer, uint64_t value)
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

/**
 * Append a 16-bit CRC to the end of a body buffer.
 */
static void append_crc(uint8_t *packet_buffer, uint16_t body_length)
{
	uint16_t crc = crc16(&packet_buffer[HEADER_LENGTH], body_length);

	fill_uint16_little(&packet_buffer[HEADER_LENGTH + body_length], crc);
}

/**
 *  *	Packet Type 1: Single Meter Readings
 *
 *	0: Timestamp
 *	8: Flow Rate
 *	12: Accumulator Value
 *	16: Temperature
 *	18: Signal Strength Metric
 *	19: CRC
 */
void fill_readings(uint8_t *buffer, meter_readings_t *readings)
{
	fill_double_little(&buffer[HEADER_LENGTH], readings->timestamp);
	fill_float_little(&buffer[HEADER_LENGTH + 8], readings->output_flow_rate);
	fill_uint32_little(&buffer[HEADER_LENGTH + 12], (uint32_t)(readings->accumulation));
	fill_uint16_little(&buffer[HEADER_LENGTH + 16], readings->output_temperature);
	buffer[HEADER_LENGTH + 18] = readings->signal_strength_metric;
}

/**
 *  0: Timestamp
 *	8: Flow Rate
 *	12: Accumulator Value
 *	16: Temperature
 *	18: Signal Strength Metric
 *	19: Raw Flow Rate
 *	23: Raw Temperature
 *	25: Raw Signal Strength
 *	33: CRC
 */
void fill_extended_readings(uint8_t *buffer, meter_readings_t *readings)
{
	fill_readings(buffer, readings);
	fill_float_little(&buffer[HEADER_LENGTH + 19], readings->raw_flow_rate);
	fill_uint16_little(&buffer[HEADER_LENGTH + 23], (uint32_t)(readings->raw_temperature));
	fill_uint64_little(&buffer[HEADER_LENGTH + 25], (uint32_t)(readings->signal_strength));
}

/**
 *  0: Timestamp
 *	8: Flow Rate
 *	12: Accumulator Value
 *	16: CRC
 */
void fill_blancett_readings(uint8_t *buffer, blancett_data_t *readings)
{
	/*Serial.println("Filling blancett readings");
	Serial.flush();*/
	fill_double_little(&buffer[HEADER_LENGTH], readings->timestamp);
	fill_float_little(&buffer[HEADER_LENGTH + 8], readings->flow_rate);
	fill_uint32_little(&buffer[HEADER_LENGTH + 12], (uint32_t)(readings->accumulation));
		/*Serial.println("blancett readings filled");
		Serial.flush();*/
}



void PacketEncoder::encodeSingleMeterReadings(meter_readings_t *readings, uint8_t **buffer, int *length)
{
	*length = HEADER_LENGTH + BODY_LENGTH_SINGLE_METER_READINGS + CRC_LENGTH;
	*buffer = (uint8_t *)malloc(*length);
	encode_header(*buffer, PACKET_TYPE_SINGLE_METER_READINGS, BODY_LENGTH_SINGLE_METER_READINGS);
	fill_readings(*buffer, readings);
	append_crc(&(*buffer[HEADER_LENGTH]), BODY_LENGTH_SINGLE_METER_READINGS);

}

void PacketEncoder::encodeExtendedSingleMeterReadings(meter_readings_t *readings, uint8_t **buffer, int *length)
{
	*length = HEADER_LENGTH + BODY_LENGTH_EXTENDED_SINGLE_METER_READINGS + CRC_LENGTH;
	*buffer = (uint8_t *)malloc(*length);
	encode_header(*buffer, PACKET_TYPE_EXTENDED_SINGLE_METER_READINGS, BODY_LENGTH_EXTENDED_SINGLE_METER_READINGS);
	fill_extended_readings(*buffer, readings);
	append_crc(*buffer, BODY_LENGTH_EXTENDED_SINGLE_METER_READINGS);
}

void PacketEncoder::encodeBlancettMeterReadings(blancett_data_t *readings, uint8_t **buffer, int *length)
{
	/*Serial.println("Encoding blancett readings");*/
	/*Serial.flush();*/
	*length = HEADER_LENGTH + BODY_LENGTH_BLANCETT_METER_READINGS + CRC_LENGTH;
	*buffer = (uint8_t *)malloc(*length);
	encode_header(*buffer, PACKET_TYPE_BLANCETT_METER_READINGS, BODY_LENGTH_BLANCETT_METER_READINGS);
	fill_blancett_readings(*buffer, readings);
	append_crc(*buffer, BODY_LENGTH_BLANCETT_METER_READINGS);
		/*Serial.println("blancett readings encoded");
		Serial.flush();*/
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

static uint16_t crc16(uint8_t *data_p, uint16_t length)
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
