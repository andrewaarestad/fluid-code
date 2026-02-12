#ifndef _FLUID_OUTPUT_CONTROLLER_H_
#define _FLUID_OUTPUT_CONTROLLER_H_

#define FLUID_LOG output_controller_debug_log

void output_controller_tick_1hz();
void output_controller_tick_loop();
void output_controller_debug_log(const char* format, ...);

#endif
