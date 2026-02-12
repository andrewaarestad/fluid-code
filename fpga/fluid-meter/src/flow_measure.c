#include "flow_measure.h"
#include <stdio.h>
#include <math.h>



int hilbert_kernel[] = {0,-47,0,-49,0,-74,0,-108,0,-153,0,-218,0,-314,0,-479,0,-843,0,-2599,0,2599,0,843,0,479,0,314,0,218,0,153,0,108,0,74,0,49,0,47,0};
int upstream_hilbert[4050];
int downstream_hilbert[4050];

#define COMPLEX_MULTr(ar,ai,br,bi) (ar*br - ai*bi)
#define COMPLEX_MULTi(ar,ai,br,bi) (ar*bi + ai*br)

flow_result estimate_flow(int * upstream, int * downstream, int len_data, int window_start, int window_end, float cf, float sf, float sos){
  int i;
  long int real, imag;
  complex_calc ip_result;
  float angle;
  float dt;
  float velocity;
  float flow;
  flow_result flow_estimate;

  // Takes hilbert transform of upstream and downstream signals
  hilbert_convolve(upstream, hilbert_kernel, upstream_hilbert, len_data, HILBERT_LENGTH);
  hilbert_convolve(downstream, hilbert_kernel, downstream_hilbert, len_data, HILBERT_LENGTH);

  // Takes inner product
  ip_result = complex_inner_product(downstream, downstream_hilbert, upstream, upstream_hilbert, window_start, window_end);

  // Finds phase angle
  angle = atan2(ip_result.correlation.imag, ip_result.correlation.real);

  // Converts to time delay
  dt = angle / (2.0 * PI * cf / sf) / sf;

  // Finds velocity
  velocity = dt * sos * sos / ( 2* (PIPE_ID / sin(TX_ANGLE))* cos(TX_ANGLE));

  // Finds the flow rate in m^3/s
  flow = (PI * (PIPE_ID/2.0) * (PIPE_ID/2.0)) * velocity;

  // Converts to m^3/min
  flow *= 60;

  // Converts Gallons/min
  flow *= GPM3;

  // Stores output
  flow_estimate.flow_gpm = flow;
  flow_estimate.flow_stats = ip_result;
  return flow_estimate;

}

complex_calc complex_inner_product(int * ar, int * ai, int * br, int * bi, int window_start, int window_end){
  
  int i;
  complex_calc result;
  result.correlation.real = 0;
  result.correlation.imag = 0;
  result.mag_a = 0;
  result.mag_b = 0;

  for( i = window_start; i < window_end; i++){
    // Finds Cross Correlation
    result.correlation.real += COMPLEX_MULTr(ar[i], ai[i], br[i], -bi[i]);
    result.correlation.imag += COMPLEX_MULTi(ar[i], ai[i], br[i], -bi[i]);

    // Finds Magnitude of Upstream
    result.mag_a += COMPLEX_MULTr(ar[i], ai[i], ar[i], -ai[i]);

    // Finds Magnitude of downstream
    result.mag_b += COMPLEX_MULTr(br[i], bi[i], br[i], -bi[i]);
  }

  // Finds square root of squared magnitude
  result.mag_a = sqrtl(result.mag_a);
  result.mag_b = sqrtl(result.mag_b);

  return result;
}

void hilbert_convolve(int * data, int * kernel, int * out, int len_data, int len_kernel){
  
  int center = (len_kernel - 1)/2;
  int i, out_sample;
  int running_sum;

  for( out_sample = center ; out_sample < len_data - center ; out_sample++){
    running_sum = 0;
    for( i = 1 ; i < 20 ; i += 2){
      running_sum += (data[out_sample + i] - data[out_sample - i]) * kernel[center - i];
    }
    out[out_sample] = running_sum >> 12;
  }

}

