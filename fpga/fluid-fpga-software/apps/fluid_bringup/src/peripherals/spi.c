
#include "spi.h"

#include <string.h>
#include "config.h"

#include "xgpio_l.h"

spi_output_data_t latched_results;


void spi_update_results(spi_output_data_t *flow_results)
{

  // int i;
  //  for( i = 0 ; i < 5 ; i++ ){
  //    Xil_Out32(FLUID_AXI_SPI_ADDRESS + 4*i, ()
  //  }
  memcpy((void*)FLUID_AXI_SPI_ADDRESS, (void*) flow_results, sizeof(spi_output_data_t));
  
  Xil_Out32(FLUID_AXI_SPI_ADDRESS_DL, 0x0);
  Xil_Out32(FLUID_AXI_SPI_ADDRESS_DL, 0x1);
  Xil_Out32(FLUID_AXI_SPI_ADDRESS_DL, 0x0);
}

void spi_write_test_output()
{
    // Writes test values to AXI SPI interface
    latched_results.timestamp = 0x123456789A;
    latched_results.flow_rate = 0x12345678;
    latched_results.total_flow = 0xA987654321;
    latched_results.offset = 0x1234;

    spi_update_results(&latched_results);
}

// TODO: Refactor to remove dependency on meter_state
void spi_output_measurements(meter_state_t *meter_state)
{
	    // Updates SPI Module with data
    latched_results.timestamp = meter_state->timestamp;

    latched_results.magnitude = meter_state->current_flow_estimate.signal_magnitude;

    latched_results.flow_rate = (int) (0x100 * meter_state->current_flow_estimate.flow.flow_gpm);

    latched_results.total_flow = meter_state->accumulation;
    latched_results.offset = meter_state->current_flow_estimate.peak_index;



    // Inject version number into magnitude value
    // TODO: MOVE THIS TO A PACKET
    // latched_results.magnitude = latched_results.magnitude | ((uint64_t)IMAGE_VERSION << 112);

    spi_update_results(&latched_results);
}