#ifndef _FLUID_FLOW_MATH_TYPES_H_
#define _FLUID_FLOW_MATH_TYPES_H_

#include <stdint.h>

typedef struct {
    long long int real;
    long long int imag;
} complex;

typedef struct {
    complex correlation;
    long long int mag_a;
    long long int mag_b;
} complex_calc;

typedef struct {
    float flow_gpm;
    complex_calc flow_stats;
} flow_computation_result_t;

typedef struct {
    flow_computation_result_t flow;
    int max_index;
    uint64_t signal_magnitude;
    float phase_angle;
    float unscaledFlow;
    float uncorrectedFlow;
    float adjustedFlow;
    int measurement_count;

    uint32_t peak_index;
    uint32_t peak_value;
    float phase_bias_estimate;
    float zero_point_estimate;
    long long sample_accumulated_value;
} flow_estimate_t;

typedef struct {
  uint64_t timestamp:40;
  unsigned int pack_01:24;
  int flow_rate;
  int64_t total_flow:40;
  int pack_02:24;
  short unsigned int offset; 
  uint64_t magnitude;
} spi_output_data_t;

#endif
