#include <stdio.h>
#include "flow_math.h"
#include "packet_encoder.h"
#include "packet_decoder.h"


void print(char *str);
uint8_t packet_buffer[80];


void uart_init()
{
    packet_decoder_init();
}


// #ifdef RECONFIGURABLE
//     printf("\033[2J");
//   printf("%s",banner);

//   printf("\nEnter Transducer Frequency (MHz): ");
//   scanf("%f", &center_frequency);
//   printf("\nEnter Number of Excitation Cycles: ");
//   scanf("%d", &number_cycles);

//   // Puts reasonable checks on these values
//   if( (_local.center_frequency < 0.5) || (_local.center_frequency > 10) ){
//     printf("Invalid Center Frequency!\n");
//     while(1);
//   }
//   if( (number_cycles < 1) || (number_cycles > 200) ){
//     printf("Invalid number of cycles!\n");
//     while(1);
//   }

//   printf("Running experiment at %f MHz with %d cycles.\n", _local.center_frequency, _local.number_cycles);
// #endif






void uart_output_debug_info(flow_estimate_t *result)
{



    // printf("\n=========\n");

    // printf("N=%d, ", _local.data_1hz.measurement_count);
    // printf("ph=%f, ", _local.data_1hz.phase_angle);
    // printf("f=%f, ", _local.data_1hz.flow_gpm);
    // printf("usf=%f, ", _local.data_1hz.unscaledFlow);
    // printf("ucf=%f, ", _local.data_1hz.uncorrectedFlow);
    // printf("af=%f, ", _local.data_1hz.adjustedFlow);
    // // printf("cor=(%lld + 1j*%lld), ", flow_estimate_1.flow_stats.correlation.real, flow_estimate_1.flow_stats.correlation.imag);
    // printf("mag=%lld, ", _local.data_1hz.signal_magnitude);
    // printf("max=(%d, %d), ",  (int)_local.data_1hz.peak_index, (int)_local.data_1hz.peak_value);
    // printf("pb=%f, ",  _local.data_1hz.phase_bias_estimate);
    // printf("z=%f, ", _local.data_1hz.zero_point_estimate);
    // // printf("sv=%lld", sample_accumulated_value);

    // printf("=========\n");


    // Prints Marker
    // printf("<-->\n");

    // printf("N=%d, ", measurement_count);
    // printf("ph=%f, ", phase_angle);
    // printf("f=%f, ", _local.flow_estimate_1.flow_gpm);
    // printf("usf=%f, ", unscaledFlow);
    // printf("ucf=%f, ", uncorrectedFlow);
    // printf("af=%f, ", adjustedFlow);
    // // printf("cor=(%lld + 1j*%lld), ", flow_estimate_1.flow_stats.correlation.real, flow_estimate_1.flow_stats.correlation.imag);
    // printf("mag=%lld, ", mag);
    // printf("max=(%d, %d), ",  max_index, max_value);
    // printf("pb=%f, ",  angle_to_gallons_per_min(get_current_phase_bias_estimate()));
    // printf("z=%f, ", _local.zero_point_estimate);
    // printf("sv=%lld", sample_accumulated_value);

    // printf("\n");

//    printf("f=%f, usf=%f, ucf=%f, af=%f, cor=(%lld + 1j*%lld), mag=(%lld, %lld), max=%d, ph=%f\n",
//           flow_estimate_1.flow_gpm,
//         unscaledFlow,
//         uncorrectedFlow,
//         adjustedFlow,
//         flow_estimate_1.flow_stats.correlation.real,
//         flow_estimate_1.flow_stats.correlation.imag,
//         flow_estimate_1.flow_stats.mag_a,
//         flow_estimate_1.flow_stats.mag_b,
//         max_index,
//         get_current_phase_bias_estimate());

    // Prints internally calculated flow
    // printf("f=%f, usf=%f, ucf=%f, af=%f, cor=(%lld + 1j*%lld), mag=(%lld, %lld), max=%d, ph=%f\n",
    //        result.flow_gpm,
    //        unscaledFlow,
    //        uncorrectedFlow,
    //        adjustedFlow,
    //        result.flow_stats.correlation.real,
    //        result.flow_stats.correlation.imag,
    //        result.flow_stats.mag_a,
    //        result.flow_stats.mag_b,
    //        _local.max_index,
    //        get_current_phase_bias_estimate());
}


void uart_output_measurements(meter_state_t *meter_state)
{
  int ii;

	    // printf("enc\n");
   packet_encoder_encode_1hz_packet(meter_state, packet_buffer);
     // printf("packet:\n");

   for (ii=0; ii<70; ii++) {
       printf("%c", packet_buffer[ii]);
   }
   printf("\n");

}

void uart_output_accumulation_buffer(meter_state_t *meter_state)
{

   packet_encoder_encode_high_rate_packet(meter_state, packet_buffer);
}


void uart_output_raw_data()
{
  // int i;
	 //    /*
  //   // Prints Channel 1a Data
  //   for( i = 0 ; i < 4000; i++ ){
  //     printf("%d,", adc_data_channel1a[i]);
  //   }
  //   printf("\n");
  //   */
  //   // Prints Channel 2a Data
  //   for( i = 0 ; i < 4000; i++ ){
  //     printf("%d,", adc_data_channel2a[i]);
  //   }
  //   printf("\n");

  //   // Prints Channel 1b Data
  //   for( i = 0 ; i < 4000; i++ ){
  //     printf("%d,", adc_data_channel1b[i]);
  //   }
  //   printf("\n");
  //   /*
  //   // Prints Channel 2b Data
  //   for( i = 0 ; i < 4000; i++ ){
  //     printf("%d,", adc_data_channel2b[i]);
  //   }
  //   printf("\n");
  //   */
}


void uart_receive_data()
{
  // TODO: FIGURE OUT A WAY TO READ UART...
  // select();
  // scanf("%f", &center_frequency);

  uint8_t byte = 1;//getc();

  packet_decoder_received_data(&byte, 1);
}


void uart_output_string(const char *message)
{
  printf(message);
  printf("\n");
}
