#ifndef _FLOW_MEASURE_H_
#define _FLOW_MEASURE_H_

#include "flow_math_types.h"

#define PI (3.141592653589793)
#define TX_ANGLE  ((90.0 - 24.2)*(PI/180.0))
#define PIPE_ID 0.019939 // mm
#define GPM3 264.172 // Gallons per cubic meter
#define HILBERT_LENGTH 41


float get_current_phase_bias_estimate();
float angle_to_gallons_per_min(float angle);
void update_phase_bias_estimate(int * upstream, int * downstream, int len_data, int search_start, int search_end);
flow_computation_result_t estimate_flow(int * upstream, int * downstream, int len_data, int window_start, int window_end, float *angle);
// complex_calc complex_inner_product(int * ar, int * ai, int * br, int * bi, int window_start, int window_end);
// void hilbert_convolve(int * data, int * kernel, int * out, int len_data, int len_kernel);


#endif
