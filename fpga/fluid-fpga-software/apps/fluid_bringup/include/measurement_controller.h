
#ifndef _FLUID_MEASUREMENT_CONTROLLER_H_
#define _FLUID_MEASUREMENT_CONTROLLER_H_

#include "flow_math_types.h"

void measurement_controller_init();
void upstream_measurement(int * buffer);
void downstream_measurement(int * buffer);
void measurement_controller_collect_measurement();
void post_process_adc_data(int measurement_count);
void create_flow_estimate(flow_estimate_t *flow_result_t);
void measurement_controller_reset_accumulation_buffer();
void measurement_controller_form_estimate();

#endif


