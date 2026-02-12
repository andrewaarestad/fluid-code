#ifndef _FLUID_SPI_H_
#define _FLUID_SPI_H_

#include "meter_state.h"
#include "flow_math_types.h"

void spi_update_results(spi_output_data_t *flow_results);
void spi_write_test_output();
void spi_output_measurements(meter_state_t *meter_state);

#endif
