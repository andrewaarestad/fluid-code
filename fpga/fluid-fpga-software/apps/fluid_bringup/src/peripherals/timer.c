
#include "xtmrctr.h"
#include "xparameters.h"
#include "config.h"
#include <stdio.h>
#include "timer.h"

XTmrCtr TimerCounter;

void timer_init()
{

    int Status;
    // Sets up timer
    Status = XTmrCtr_Initialize(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID);
    if (Status != XST_SUCCESS) {
        printf("Failed to init the timer!\n");
    }
    XTmrCtr_SetOptions(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID,
                       XTC_AUTO_RELOAD_OPTION | XTC_DOWN_COUNT_OPTION);

    XTmrCtr_SetResetValue(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID, SAMPLE_PERIOD);

}


void timer_reset()
{

    unsigned int Status = *((unsigned int *)XPAR_AXI_TIMER_0_BASEADDR);
    *((unsigned int *)XPAR_AXI_TIMER_0_BASEADDR) = Status;


    // int Status = *((unsigned int *)XPAR_AXI_TIMER_0_BASEADDR);
    // *((unsigned int *)XPAR_AXI_TIMER_0_BASEADDR) = Status;
}

void timer_start()
{

    // Starts the timer
    XTmrCtr_Start(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID);
}

bool timer_is_expired()
{
    return XTmrCtr_IsExpired(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID);
}