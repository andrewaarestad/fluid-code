
#include "meter_state.h"

typedef struct {

	meter_state_t state;

} meter_state_local_t;

meter_state_local_t _local;



void meter_state_init()
{
    _local.state.timestamp = 0;
    _local.state.accumulation = 0;


    meter_state_reset_measurement_count();
}


void meter_state_reset_measurement_count()
{
	_local.state.current_flow_estimate.measurement_count = 0;
}

int meter_state_get_measurement_count()
{
	return _local.state.current_flow_estimate.measurement_count;
}

void meter_state_accumulate_gallons(float gallons)
{
	_local.state.accumulation += gallons;
}

void meter_state_tick_1hz()
{
	_local.state.timestamp += 0x8000;
}

void meter_state_increment_measurement_count()
{
	_local.state.current_flow_estimate.measurement_count++;
}

float meter_state_gallons_used_since_last_flow_estimate()
{
	return _local.state.current_flow_estimate.flow.flow_gpm / 60.0 * 0x100;
}

meter_state_t * meter_state_get_current_state()
{
	return &_local.state;
}

flow_estimate_t * meter_state_get_current_flow_estimate()
{
	return &_local.state.current_flow_estimate;
}

int * meter_state_get_upstream_accumulation_buffer()
{
	return _local.state.upstream_data;
}

int * meter_state_get_downstream_accumulation_buffer()
{
	return _local.state.downstream_data;
}
