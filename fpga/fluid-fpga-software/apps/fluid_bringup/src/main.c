#include "platform.h"
#include "xparameters.h"

#include "adc.h"
#include "measurement_controller.h"
#include "gpio.h"
#include "timer.h"
#include "fifo.h"
#include "pulser.h"
#include "timer.h"
#include "spi.h"
#include "uart.h"
#include "meter_state.h"
#include "output_controller.h"
#include "output_enable.h"

void setup()
{

    FLUID_LOG("Starting up FPGA...");

    meter_state_init();
    output_enable_init();
    measurement_controller_init();
    gpio_init();
    timer_init();
    fifo_init();
    platform_init();
    adc_init();
    pulser_init();
    uart_init();

    timer_start();

    spi_write_test_output();

    FLUID_LOG("Startup complete");

}


void loop()
{
    uart_receive_data();
    measurement_controller_collect_measurement();

    output_controller_tick_loop();

    if (timer_is_expired()) {

        FLUID_LOG("Building estimate...");

        timer_reset();
        meter_state_tick_1hz();

        measurement_controller_form_estimate();
        meter_state_accumulate_gallons(meter_state_gallons_used_since_last_flow_estimate());

        output_controller_tick_1hz();

        gpio_set_system_ready();
    }
}

int main()
{
    setup();

    while(1) {
        loop();
    }
}
