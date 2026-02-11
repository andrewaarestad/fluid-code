/*
 * SoftApController.cpp
 *
 *  Created on: Jul 18, 2017
 *      Author: andrew
 */

#include "SoftApController.h"
#include "Particle.h"
#include "Scheduler.h"
#include "FluidLogging.h"
#include "PhotonWatchdogs.h"

void timerTimeout();

Timer buttonTimeoutTimer(4000, timerTimeout, true);

SoftApController::SoftApController()
{

}

void SoftApController::setupButtonPressedISR()
{
	LOG_INFO("SOFTAP,PRESSED");
	if (WiFi.listening()){
		LOG_INFO("SOFTAP,ALREADY LISTENING");
	} else {
		LOG_INFO("SOFTAP,RESET TIMER");
		buttonTimeoutTimer.resetFromISR();
	}
}

void SoftApController::setupButtonReleasedISR()
{
	LOG_INFO("SOFTAP,RELEASE");
	buttonTimeoutTimer.stopFromISR();
}

void timerTimeout()
{
	LOG_INFO("SOFTAP,TIMEOUT");
	WiFi.listen();

	uint32_t freemem = System.freeMemory();
	LOG_INFO("SOFTAP,FREEMEM,%i", freemem);

//	PhotonWatchdogs::stop();
}
