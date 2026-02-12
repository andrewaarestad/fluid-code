
#include "output_controller.h"
#include "output_enable.h"
#include "meter_state.h"
#include "uart.h"
#include "spi.h"
#include <stdarg.h>
#include <stdio.h>

char dest1[1024];
char dest2[1024];

void output_controller_tick_1hz()
{
	if (output_enable_is_packet_output_enabled(PACKET_TYPE_FPGA_1HZ_DATA)) {

    	uart_output_measurements(meter_state_get_current_state());
	}

    spi_output_measurements(meter_state_get_current_state());
}

void output_controller_tick_loop()
{
	if (output_enable_is_packet_output_enabled(PACKET_TYPE_FPGA_HIGH_RATE_RAW_DATA)) {

    	uart_output_accumulation_buffer(meter_state_get_current_state());
	}
}

void output_controller_debug_log(const char* format, ...)
{
	if (output_enable_is_packet_output_enabled(PACKET_TYPE_FPGA_DEBUG_LOG)) {

	    va_list argptr;
	    va_start(argptr, format);
	    vsprintf(dest1, format, argptr);
	    va_end(argptr);

	    uart_output_string(dest1);

	}
}
