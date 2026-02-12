#ifndef _FLUID_UART_H_
#define _FLUID_UART_H_


#include "flow_math_types.h"

void uart_init();

void uart_output_debug_info(flow_estimate_t *result);
void uart_output_measurements(meter_state_t *meter_state);
void uart_output_raw_data();

void uart_output_string(const char *message);

void uart_receive_data();

void uart_output_accumulation_buffer(meter_state_t *meter_state);

#endif
