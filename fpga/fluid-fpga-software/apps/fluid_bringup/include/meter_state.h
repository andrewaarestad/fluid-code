#ifndef _FLUID_METER_STATE_H_
#define _FLUID_METER_STATE_H_

#define ADC_BUFFER_SIZE 4050

#include <stdint.h>
#include "flow_math.h"

typedef struct {
    uint64_t timestamp;
    int64_t accumulation;
    flow_estimate_t current_flow_estimate;

	int upstream_data[ADC_BUFFER_SIZE];
	int downstream_data[ADC_BUFFER_SIZE];

} meter_state_t;


void meter_state_init();
void meter_state_reset_measurement_count();
int meter_state_get_measurement_count();
void meter_state_accumulate_gallons(float gallons);
void meter_state_tick_1hz();
void meter_state_increment_measurement_count();
float meter_state_gallons_used_since_last_flow_estimate();
meter_state_t *meter_state_get_current_state();
flow_estimate_t *meter_state_get_current_flow_estimate();
int * meter_state_get_upstream_accumulation_buffer();
int * meter_state_get_downstream_accumulation_buffer();

#endif
