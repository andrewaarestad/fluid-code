/*
 * PhotonWatchdogs.h
 *
 *  Created on: Jan 18, 2018
 *      Author: andrew
 */

#ifndef APP_INC_PHOTONWATCHDOGS_H_
#define APP_INC_PHOTONWATCHDOGS_H_

#include "application.h"
#include "SparkIntervalTimer.h"

namespace PhotonWatchdogs{

    extern IntervalTimer _wdgTimer;
    extern unsigned long _aliveCount;
    extern unsigned long _timeoutval;
    extern bool _wwdgRunning;
    extern bool _iwdgRunning;

    void _tickleWDGs();


    //_timeout = timout for calling tickle in msec (percision = 10ms)
    /* @brief Starts one or both watchdogs. The first two parameters are
     * flags to start the watchdogs, the timeout is specified in milliseconds
     * and tells the watchdog(s) when to reset if tickle() is not called. Last
     * the HW timer is specified using the TIMER constants from SparkIntervalTimer
     * library. We recommend using TIMER7.
     */
    void begin(bool _enableWwdg,bool _enableIwdg,unsigned long _timeout, TIMid id);
    /* @brief When having activated one or both watchdogs you need to call this
     * function regularly from your program. If you don't call it during or before
     * the specified timeout is reached, the watchdog(s) will reset.
     */
    void tickle();


    void start();
    void stop();



}



#endif /* APP_INC_PHOTONWATCHDOGS_H_ */
