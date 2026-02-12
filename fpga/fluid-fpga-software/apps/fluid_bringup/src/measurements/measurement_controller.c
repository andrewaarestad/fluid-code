
#include "flow_math.h"
#include "config.h"
#include "pulser.h"
#include "fifo.h"
#include "gpio.h"
#include "timer.h"
#include "meter_state.h"


int adc_data_buffer_upstream[ADC_BUFFER_SIZE];
int adc_data_buffer_downstream[ADC_BUFFER_SIZE];

int adc_data_temp_upstream[ADC_BUFFER_SIZE];
int adc_data_temp_downstream[ADC_BUFFER_SIZE];


void measurement_controller_reset_accumulation_buffer()
{
    int j;

    for( j = MEASUREMENT_WINDOW_START ; j < MEASUREMENT_WINDOW_STOP ; j++){
      adc_data_buffer_upstream[j] = 0;
      adc_data_buffer_downstream[j] = 0;
    }
}

void measurement_controller_init()
{
    pulser_init();

    measurement_controller_reset_accumulation_buffer();
}

void upstream_measurement(int * buffer){

  int num_bytes_in_fifo = 0;  

  fifo_reset();
  gpio_set_tx_channel_1();
  gpio_set_trigger();
  
  // Wait for data to arrive in FIFO
  while (num_bytes_in_fifo < (4000*4)){
    num_bytes_in_fifo = fifo_get_channel_2_num_bytes();
  }
      
  gpio_clear_trigger();
  fifo_read_channel_2(buffer);
}

void downstream_measurement(int * buffer){

  int num_bytes_in_fifo = 0; 

  fifo_reset();
  gpio_set_tx_channel_2();
  gpio_set_trigger();
  
  while (num_bytes_in_fifo < (4000*4)){
    num_bytes_in_fifo = fifo_get_channel_1_num_bytes();
  }
  
  gpio_clear_trigger();
  fifo_read_channel_1(buffer);
}


void measurement_controller_collect_measurement()
{

    int j;


    upstream_measurement(adc_data_temp_upstream);
    downstream_measurement(adc_data_temp_downstream);
    for( j = MEASUREMENT_WINDOW_START ; j < MEASUREMENT_WINDOW_STOP ; j++){
      adc_data_buffer_upstream[j] += adc_data_temp_upstream[j];
      adc_data_buffer_downstream[j] += adc_data_temp_downstream[j];
    }

    meter_state_increment_measurement_count();

}


void post_process_adc_data(int measurement_count)
{
  int j;
    int *upstream_data = meter_state_get_upstream_accumulation_buffer();
    int *downstream_data = meter_state_get_downstream_accumulation_buffer();

  // TODO: CAN WE SHIFT INSTEAD OF DIVIDE?

    for ( j = MEASUREMENT_WINDOW_START ; j < MEASUREMENT_WINDOW_STOP ; j++){
      upstream_data[j] = (double)upstream_data[j] / measurement_count;
      downstream_data[j] = (double)downstream_data[j] / measurement_count;
    }

}



// TODO: MOVE THIS TO A SEPARATE FILE eg. flow_estimator.c

void create_flow_estimate(flow_estimate_t *estimate)
{

    int i;
    int window_start;
    int window_end;

    
    int *upstream_data = meter_state_get_upstream_accumulation_buffer();
    int *downstream_data = meter_state_get_downstream_accumulation_buffer();


    update_phase_bias_estimate(upstream_data, downstream_data, 4000, 600, 1250);


	    // Finds peak
    int max_index = 0;
    int max_value = -10000;
    for(i = MEASUREMENT_WINDOW_START; i < MEASUREMENT_WINDOW_STOP ; i ++){
      if(upstream_data[i] > max_value){
       max_value = upstream_data[i];
       max_index = i;
      }
    }

    // Creates dynamic window
    window_start = max_index - WINDOW_HALF_LENGTH - 25;
    window_end = max_index + WINDOW_HALF_LENGTH - 25;

    // Calculates Flow
    // todo: confirm what is going on with phase angle here
    estimate->flow = estimate_flow(upstream_data, downstream_data, 4000, window_start, window_end, &estimate->phase_angle);



    estimate->signal_magnitude = (estimate->flow.flow_stats.mag_a + estimate->flow.flow_stats.mag_b) / 2;

    if (estimate->signal_magnitude < MINIMUM_MAGNITUDE_FOR_SIGNAL_PRESENT){
      estimate->flow.flow_gpm = 0;
      estimate->unscaledFlow = 0;
      estimate->uncorrectedFlow = 0;
      estimate->adjustedFlow = 0;
    } else {

      // Temporary correction
      estimate->unscaledFlow = estimate->flow.flow_gpm;
      estimate->flow.flow_gpm *= SCALE_CORRECTION_FACTOR;

      estimate->uncorrectedFlow = estimate->flow.flow_gpm;
      estimate->flow.flow_gpm += BIAS_CORRECTION_FACTOR;

      // adjustedFlow = uncorrectedFlow - angle_to_gallons_per_min(get_current_phase_bias_estimate());
      // printf("z=%f, ucf=%f, i1=%f, i2=%f, => uz=", _local.zero_point_estimate, uncorrectedFlow, 19 * _local.zero_point_estimate, (19 * _local.zero_point_estimate + uncorrectedFlow));
      // _local.zero_point_estimate = (19 * _local.zero_point_estimate + uncorrectedFlow) / 20;
      // printf("%f\n", _local.zero_point_estimate);
      estimate->adjustedFlow = estimate->uncorrectedFlow += BIAS_CORRECTION_FACTOR;
    }

    if ((estimate->flow.flow_gpm > 0 && estimate->flow.flow_gpm < MINIMUM_FLOW_RATE_FOR_CLAMPING_TO_ZERO) ||
            (estimate->flow.flow_gpm < 0 && estimate->flow.flow_gpm > -MINIMUM_FLOW_RATE_FOR_CLAMPING_TO_ZERO)){

      estimate->flow.flow_gpm = 0;

    }


    estimate->flow.flow_gpm = (estimate->flow.flow_gpm * (MA_NUMBER - 1) + estimate->flow.flow_gpm) / MA_NUMBER;

    // for( i = 1 ; i < MA_NUMBER; i++){
    //   ma[i] = ma[i - 1];
    // }
    // ma[0] = flow_estimate_1.flow_gpm;

    // flow_estimate_1.flow_gpm = 0;
    // for( i = 0 ; i < MA_NUMBER ; i++ ){
    //   flow_estimate_1.flow_gpm += ma[i];
    // }
    // flow_estimate_1.flow_gpm /= MA_NUMBER;

    measurement_controller_reset_accumulation_buffer();



}


void measurement_controller_form_estimate()
{
    post_process_adc_data(meter_state_get_measurement_count());
    create_flow_estimate(meter_state_get_current_flow_estimate());
}