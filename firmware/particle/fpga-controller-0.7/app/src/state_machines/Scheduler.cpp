/*
 * Scheduler.cpp
 *
 *  Created on: Jun 16, 2017
 *      Author: andrew
 */

#include "Scheduler.h"
#include "Particle.h"

// ============================================================================
// PRIVATE DATA
// ============================================================================

static bool _shouldCheckForNewFirmware = false;
static bool _shouldUploadDataBuffer = false;
//static bool _allowLogin = false;
static bool _shouldReadMeter = false;
static bool _shouldSyncMeterTime = false;
static bool _shouldTestConnectivity = false;

static int seconds_until_next_upload = UPLOAD_PERIOD_SEC;
static int seconds_until_next_particle_connect_attempt = PARTICLE_CONNECT_ATTEMPT_PERIOD_SEC;
static int seconds_until_next_connectivity_check = CONNECTIVITY_CHECK_PERIOD_SEC;
//static int seconds_until_next_login = LOGIN_RETRY_PERIOD_SEC;
static int seconds_until_next_meter_time_sync = METER_TIME_SYNC_PERIOD_SEC;
static int seconds_until_next_firmware_update_attempt = FIRMWARE_UPDATE_CHECK_PERIOD_SEC;

// ============================================================================
// PUBLIC FUNCTIONS
// ============================================================================

void Scheduler::tick_1hz(fpga_state_t fpgaState)
{
	_shouldReadMeter = true;
	if (!_shouldUploadDataBuffer && fpgaState == FPGA_READY){
		seconds_until_next_upload--;
//		Serial.printlnf("Uploading in %i sec.", seconds_until_next_upload);
		if (seconds_until_next_upload <= 0){
			_shouldUploadDataBuffer = true;
			seconds_until_next_upload = UPLOAD_PERIOD_SEC;
		}
	}
	if (!_shouldSyncMeterTime){
		seconds_until_next_meter_time_sync--;
		if (seconds_until_next_meter_time_sync <= 0){
			_shouldSyncMeterTime = true;
			seconds_until_next_meter_time_sync = METER_TIME_SYNC_PERIOD_SEC;
		}
	}
	if (!_shouldTestConnectivity){
		seconds_until_next_connectivity_check--;
		if (seconds_until_next_connectivity_check <= 0){
			_shouldTestConnectivity = true;
			seconds_until_next_connectivity_check = CONNECTIVITY_CHECK_PERIOD_SEC;
		}
	}
	if (!_shouldCheckForNewFirmware){
		seconds_until_next_firmware_update_attempt--;
		if (seconds_until_next_firmware_update_attempt <= 0){
			_shouldCheckForNewFirmware = true;
			seconds_until_next_firmware_update_attempt = FIRMWARE_UPDATE_CHECK_PERIOD_SEC;
		}
	}

}

bool Scheduler::shouldCheckForNewFirmware()
{
	return _shouldCheckForNewFirmware;
}
void Scheduler::didCheckForNewFirmware()
{
	_shouldCheckForNewFirmware = false;
}

bool Scheduler::shouldUploadDataBuffer()
{
	return _shouldUploadDataBuffer;
}
void Scheduler::didUploadDataBuffer()
{
	_shouldUploadDataBuffer = false;
}

bool Scheduler::shouldReadMeter()
{
	return _shouldReadMeter;
}
void Scheduler::didReadMeter()
{
	_shouldReadMeter = false;
}

bool Scheduler::shouldSyncMeterTime()
{
	return _shouldSyncMeterTime;
}
void Scheduler::didSyncMeterTime()
{
	_shouldSyncMeterTime = false;
}

bool Scheduler::shouldTestConnectivity()
{
	return _shouldTestConnectivity;
}
void Scheduler::didTestConnectivity()
{
	_shouldTestConnectivity = false;
}

bool Scheduler::shouldReset()
{
	// Reset at 1 am if the system has been up for more than 2 hrs
	if (Time.hour() == 1 && millis() > 2 * 3600 * 1000){
		return true;
	} else {
		return false;
	}
}
