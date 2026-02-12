#include "flow_math.h"
#include <stdio.h>
#include <math.h>



int hilbert_kernel[] = {0,-47,0,-49,0,-74,0,-108,0,-153,0,-218,0,-314,0,-479,0,-843,0,-2599,0,2599,0,843,0,479,0,314,0,218,0,153,0,108,0,74,0,49,0,47,0};
int upstream_hilbert[4050];
int downstream_hilbert[4050];

#define COMPLEX_MULTr(ar,ai,br,bi) (ar*br - ai*bi)
#define COMPLEX_MULTi(ar,ai,br,bi) (ar*bi + ai*br)

#define SPEED_OF_SOUND 1460

#define CF 1.0e6
#define SF 25e6

static float phase_bias_estimate = 0;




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
    // out[out_sample] = running_sum / 4096;
    out[out_sample] = running_sum >> 12;
  }

}








float get_current_phase_bias_estimate()
{
    return phase_bias_estimate;
}

void update_phase_bias_estimate(int * upstream, int * downstream, int len_data, int search_start, int search_end)
{
	complex_calc ip_result;
	float angle;
	int window_start;
	int window_end;
	int i;

	// Finds peak
	int max_index = 0;
	int max_value = -10000;
	for(i = 1900; i < 2500 ; i ++){
	  if(upstream[i] > max_value){
	max_value = upstream[i];
	max_index = i;
	  }
	}

	// Creates dynamic window
	window_start = max_index - 50 - 25;
	window_end = max_index + 50 - 25;

	hilbert_convolve(upstream, hilbert_kernel, upstream_hilbert, len_data, HILBERT_LENGTH);
	hilbert_convolve(downstream, hilbert_kernel, downstream_hilbert, len_data, HILBERT_LENGTH);

	// Takes inner product
	ip_result = complex_inner_product(downstream, downstream_hilbert, upstream, upstream_hilbert, window_start, window_end);

	// Finds phase angle
	angle = atan2(ip_result.correlation.imag, ip_result.correlation.real);

  phase_bias_estimate = angle;
  // phase_bias_estimate = (9 * phase_bias_estimate + angle) / 10;
}

float angle_to_gallons_per_min(float angle)
{

  float dt;
  float velocity;
  float flow;


  // Converts to time delay
  dt = angle / (2.0 * PI * CF / SF) / SF;

  // Finds velocity
  velocity = dt * SPEED_OF_SOUND * SPEED_OF_SOUND / ( 2* (PIPE_ID / sin(TX_ANGLE))* cos(TX_ANGLE));

  // Finds the flow rate in m^3/s
  flow = (PI * (PIPE_ID/2.0) * (PIPE_ID/2.0)) * velocity;

  // Converts to m^3/min
  flow *= 60;

  // Converts Gallons/min
  flow *= GPM3;

  return flow;
}

flow_computation_result_t estimate_flow(int * upstream, int * downstream, int len_data, int window_start, int window_end, float *angle){
  
  // long int real, imag;
  complex_calc ip_result;
  // float angle;
  flow_computation_result_t flow_estimate;

  // Takes hilbert transform of upstream and downstream signals
  hilbert_convolve(upstream, hilbert_kernel, upstream_hilbert, len_data, HILBERT_LENGTH);
  hilbert_convolve(downstream, hilbert_kernel, downstream_hilbert, len_data, HILBERT_LENGTH);

  // Takes inner product
  ip_result = complex_inner_product(downstream, downstream_hilbert, upstream, upstream_hilbert, window_start, window_end);

  // Finds phase angle
  *angle = atan2(ip_result.correlation.imag, ip_result.correlation.real);

  // Correct for estimated phase bias
  //angle -= phase_bias_estimate;

  // Stores output
  flow_estimate.flow_gpm = angle_to_gallons_per_min(*angle);
  flow_estimate.flow_stats = ip_result;
  return flow_estimate;

}

