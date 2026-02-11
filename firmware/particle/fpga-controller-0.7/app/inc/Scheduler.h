/*
 * Scheduler.h
 *
 *  Created on: Jun 16, 2017
 *      Author: andrew
 */

#ifndef APP_SRC_CONTROLLERS_SCHEDULER_H_
#define APP_SRC_CONTROLLERS_SCHEDULER_H_

#include "FpgaBootController.h"

#define UPLOAD_PERIOD_SEC 60
//#define UPLOAD_PERIOD_SEC 300
#define PARTICLE_CONNECT_ATTEMPT_PERIOD_SEC 120
#define CONNECTIVITY_CHECK_PERIOD_SEC 120
#define LOGIN_RETRY_PERIOD_SEC 15
#define METER_TIME_SYNC_PERIOD_SEC 3600
#define FIRMWARE_UPDATE_CHECK_PERIOD_SEC 3600

class Scheduler {

public:

//	static void tick_loop();
	static void tick_1hz(fpga_state_t fpgaState);

	static bool shouldCheckForNewFirmware();
	static void didCheckForNewFirmware();

	static bool shouldUploadDataBuffer();
	static void didUploadDataBuffer();

	static bool shouldReadMeter();
	static void didReadMeter();

	static bool shouldTestConnectivity();
	static void didTestConnectivity();

//	static bool allowLogin();
//	static void didAttemptLogin();

	static bool shouldSyncMeterTime();
	static void didSyncMeterTime();

	static bool shouldReset();

};

#endif /* APP_SRC_CONTROLLERS_SCHEDULER_H_ */
