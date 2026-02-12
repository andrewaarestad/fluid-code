#ifndef _FLOW_MEASURE_H_
#define _FLOW_MEASURE_H_

#define PI (3.141592653589793)
#define TX_ANGLE  ((90.0 - 24.2)*(PI/180.0))
#define PIPE_ID 0.019939 // mm
#define GPM3 264.172 // Gallons per cubic meter
#define HILBERT_LENGTH 41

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
} flow_result;

flow_result estimate_flow(int * upstream, int * downstream, int len_data, int window_start, int window_end, float cf, float sf, float sos);
complex_calc complex_inner_product(int * ar, int * ai, int * br, int * bi, int window_start, int window_end);
void hilbert_convolve(int * data, int * kernel, int * out, int len_data, int len_kernel);


#endif
