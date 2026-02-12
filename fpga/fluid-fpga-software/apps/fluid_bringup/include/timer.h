#ifndef _FLUID_TIMER_H_
#define _FLUID_TIMER_H_

#include <stdbool.h>

void timer_init();
void timer_reset();
void timer_start();
bool timer_is_expired();

#endif
