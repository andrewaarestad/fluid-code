/*
 * DebugInstrumentation.h
 *
 *  Created on: Oct 6, 2018
 *      Author: andrew
 */

#ifndef APP_INC_DEBUGINSTRUMENTATION_H_
#define APP_INC_DEBUGINSTRUMENTATION_H_

#include "FpgaSpiInterface.h"
#include "packet_type_fpga_1hz_measurement_data.h"

class DebugInstrumentation {
public:
	static void instrumentMeasurements(meter_readings_t *readings);
	static void instrumentFpgaMeasurements(packet_type_fpga_1hz_measurement_data_body_t *packet);
};



#endif /* APP_INC_DEBUGINSTRUMENTATION_H_ */
