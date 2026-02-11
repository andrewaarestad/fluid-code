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
 */

#include "PacketEncoder.h"
#include <fbsp.h>

#define BODY_LENGTH_SINGLE_METER_READINGS 19
#define BODY_LENGTH_EXTENDED_SINGLE_METER_READINGS 33




/**
 *  *	Packet Type 1: Single Meter Readings
 *
 *	0: Timestamp
 *	8: Flow Rate * 1000
 *	12: Accumulator Value
 *	16: Temperature
 *	18: Signal Strength Metric
 *	19: CRC
 */
void fill_readings(uint8_t *buffer, meter_readings_t *readings)
{
	packet_utils_fill_double_little(&buffer[FBSP_PACKET_HEADER_LENGTH], readings->timestamp);
	packet_utils_fill_float_little(&buffer[FBSP_PACKET_HEADER_LENGTH + 8], readings->output_flow_rate);
	packet_utils_fill_uint32_little(&buffer[FBSP_PACKET_HEADER_LENGTH + 12], (uint32_t)(readings->accumulation >> 8));
	packet_utils_fill_uint16_little(&buffer[FBSP_PACKET_HEADER_LENGTH + 16], readings->output_temperature);
	buffer[FBSP_PACKET_HEADER_LENGTH + 18] = readings->signal_strength_metric;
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
	packet_utils_fill_float_little(&buffer[FBSP_PACKET_HEADER_LENGTH + 19], readings->raw_flow_rate);
	packet_utils_fill_uint16_little(&buffer[FBSP_PACKET_HEADER_LENGTH + 23], (uint32_t)(readings->raw_temperature));
	packet_utils_fill_uint64_little(&buffer[FBSP_PACKET_HEADER_LENGTH + 25], (uint32_t)(readings->signal_strength));
}

void PacketEncoder::encodeSingleMeterReadings(meter_readings_t *readings, uint8_t **buffer, int *length)
{
	*length = FBSP_PACKET_HEADER_LENGTH + BODY_LENGTH_SINGLE_METER_READINGS + FBSP_PACKET_CRC_LENGTH;
	*buffer = (uint8_t *)malloc(*length);
	packet_utils_encode_header(*buffer, PACKET_TYPE_SINGLE_METER_READINGS, BODY_LENGTH_SINGLE_METER_READINGS);
	fill_readings(*buffer, readings);
	packet_utils_append_crc(&(*buffer[FBSP_PACKET_HEADER_LENGTH]), BODY_LENGTH_SINGLE_METER_READINGS);

}

void PacketEncoder::encodeExtendedSingleMeterReadings(meter_readings_t *readings, uint8_t **buffer, int *length)
{
	*length = FBSP_PACKET_HEADER_LENGTH + BODY_LENGTH_EXTENDED_SINGLE_METER_READINGS + FBSP_PACKET_CRC_LENGTH;
	*buffer = (uint8_t *)malloc(*length);
	packet_utils_encode_header(*buffer, PACKET_TYPE_EXTENDED_SINGLE_METER_READINGS, BODY_LENGTH_EXTENDED_SINGLE_METER_READINGS);
	fill_extended_readings(*buffer, readings);
	packet_utils_append_crc(*buffer, BODY_LENGTH_EXTENDED_SINGLE_METER_READINGS);
}





