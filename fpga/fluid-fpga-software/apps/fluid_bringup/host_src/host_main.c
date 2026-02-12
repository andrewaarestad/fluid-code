#include <stdio.h>
#include <math.h>
#include "flow_measure.h"

// Arrays to hold data
int upstream[4050];
int downstream[4050];

// Sets file parameters for test data
char * filename = "./data/raw.bin";
int number_samples = 4000;
int number_captures = 501;

// Sets processing data
int window_start = 1750;
int window_end = 1950;

int main( void )
{

  int i = 0; 
  FILE * fptr;
  int sample;
  
  flow_result flow;
  float corrcoef;
  double fr, fi;

  // Banner message
  printf("Running host side validation test...\n");

  // Opens data file
  fptr = fopen(filename, "r");

  for( i = 0 ; i < number_captures ; i ++ ){
    // Reads data
    fread(upstream, sizeof(int), number_samples, fptr);
    fread(downstream, sizeof(int), number_samples, fptr);

    flow = estimate_flow(upstream, downstream, number_samples, window_start, window_end, 1.0e6, 25.0e6, 1480);

    fr = flow.flow_stats.correlation.real;
    fi = flow.flow_stats.correlation.imag;

    corrcoef = sqrt(fr*fr + fi*fi);
    corrcoef /= flow.flow_stats.mag_a;
    corrcoef /= flow.flow_stats.mag_b;

    printf("Capture %d:\t %f\n",i, flow.flow_gpm);
    printf("Correlation Coef: %f\n", corrcoef);
    //    printf("Correlation: %d\t %d\n", flow.flow_stats.correlation.real, flow.flow_stats.correlation.imag);
  }
  return 0;
}
