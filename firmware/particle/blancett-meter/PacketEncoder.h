/*
 * PacketEncoder.h
 *
 *  Created on: Jun 27, 2017
 *      Author: andrew
 */

#ifndef APP_SRC_CONTROLLERS_PACKETENCODER_H_
#define APP_SRC_CONTROLLERS_PACKETENCODER_H_

#include "Meter.h"

class PacketEncoder {

public:

	static void encodeSingleMeterReadings(meter_readings_t *readings, uint8_t **buffer, int *length);
	static void encodeExtendedSingleMeterReadings(meter_readings_t *readings, uint8_t **buffer, int *length);

	static void encodeBlancettMeterReadings(blancett_data_t *readings, uint8_t **buffer, int *length);

};

#endif /* APP_SRC_CONTROLLERS_PACKETENCODER_H_ */
