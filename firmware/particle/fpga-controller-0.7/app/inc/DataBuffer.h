/*
 * DataBuffer.h
 *
 *  Created on: Jun 12, 2017
 *      Author: andrew
 */

#ifndef APP_SRC_CONTROLLERS_DATABUFFER_H_
#define APP_SRC_CONTROLLERS_DATABUFFER_H_

#include "FpgaSpiInterface.h"
#include "packet_type_fpga_1hz_measurement_data.h"


typedef struct {

	uint32_t accumulation;
	uint64_t timestamp;
	uint16_t temperature;
	uint8_t signal_strength_metric;
	float flow_gpm;
	uint32_t signal_strength;

} data_buffer_record_t;

class DataBuffer {
public:
	static void init();

	static void push(meter_readings_t *readings);
	static void pushFpgaMeasurements(packet_type_fpga_1hz_measurement_data_body_t *packet);
	//	static bool pop(meter_readings_t *readings);
	static bool get(int index, data_buffer_record_t *record);
	static bool peek(data_buffer_record_t *record);
	static void clear();
	static int count();
	static int getLastMeterVersion();

private:


	static int _readIdx;
	static int _writeIdx;
	static int _count;

	static void incrementReadIndex();
	static void incrementWriteIndex();
};

#endif /* APP_SRC_CONTROLLERS_DATABUFFER_H_ */
