#include "PhotonWatchdogs.h"
#include "SparkIntervalTimer.h"
#include "FluidLogging.h"

#include "stm32f2xx_rcc.h"
#include "stm32f2xx_iwdg.h"

IntervalTimer PhotonWatchdogs::_wdgTimer;
unsigned long PhotonWatchdogs::_aliveCount;
unsigned long PhotonWatchdogs::_timeoutval;
bool PhotonWatchdogs::_wwdgRunning;
bool PhotonWatchdogs::_iwdgRunning;



void PhotonWatchdogs::_tickleWDGs()
{
//	LOG_INFO("PhotonWatchdogs::_tickleWDGs()");
	if(_aliveCount < PhotonWatchdogs::_timeoutval) {
		if(PhotonWatchdogs::_wwdgRunning) {
			WWDG_SetCounter(0x7F);
		}
		if(PhotonWatchdogs::_iwdgRunning) {
			IWDG_ReloadCounter();
		}
		PhotonWatchdogs::_aliveCount++;
	}
	// deactivate WWDG if OTA updates pending
	//    if(System.updatesPending()) {
	//        if(PhotonWatchdogs::_wwdgRunning) {
	//            WWDG_DeInit();
	//        }
	//        System.enableUpdates();
	//        PhotonWatchdogs::_wdgTimer.end();
	//    }
}

void handle_update(system_event_t event, int param)
{
	PhotonWatchdogs::stop();
	System.enableUpdates();
}

void PhotonWatchdogs::stop()
{
	LOG_INFO("PhotonWatchdogs::stop()");
	if(PhotonWatchdogs::_wwdgRunning) {
		WWDG_DeInit();
	}
	PhotonWatchdogs::_wdgTimer.end();
}

void PhotonWatchdogs::start()
{
	LOG_INFO("PhotonWatchdogs::start()");

	PhotonWatchdogs::begin(true,true,10000,TIMER7);
}

void PhotonWatchdogs::begin(bool _enableWwdg,bool _enableIwdg,unsigned long _timeout, TIMid id)
{
	LOG_INFO("PhotonWatchdogs::begin()");
	if(!_enableWwdg && !_enableIwdg) {
		// nothing to do ...
		return;
	}
	PhotonWatchdogs::_aliveCount = 0;
	PhotonWatchdogs::_timeoutval = _timeout / 10;

	RCC_LSICmd(ENABLE); //LSI is needed for Watchdogs

	PhotonWatchdogs::_wdgTimer.begin(PhotonWatchdogs::_tickleWDGs, 20, hmSec, id);
	// OTA updates won't work with watchdog enabled
	System.disableUpdates();
	PhotonWatchdogs::_wwdgRunning = _enableWwdg;
	if(_enableWwdg) {
		RCC_APB1PeriphClockCmd(RCC_APB1Periph_WWDG, ENABLE);
		WWDG_SetPrescaler(WWDG_Prescaler_8);
		WWDG_SetWindowValue(0x7F);
		WWDG_Enable(0x7F);
	}
	PhotonWatchdogs::_iwdgRunning = _enableIwdg;
	if(_enableIwdg) {
		IWDG_WriteAccessCmd(IWDG_WriteAccess_Enable);
		IWDG_SetPrescaler(IWDG_Prescaler_256);
		IWDG_WriteAccessCmd(IWDG_WriteAccess_Enable);
		IWDG_SetReload(0xFFF);
		IWDG_WriteAccessCmd(IWDG_WriteAccess_Enable);
		IWDG_Enable();
	}

	System.on(firmware_update_pending, handle_update);
}



void PhotonWatchdogs::tickle()
{
//	LOG_INFO("PhotonWatchdogs::tickle()");
	PhotonWatchdogs::_aliveCount = 0;
}
