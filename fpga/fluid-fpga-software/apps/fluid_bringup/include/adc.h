#ifndef _FLUID_ADC_H_
#define _FLUID_ADC_H_

#include "xspi.h"

#define ADC_SPI_ID       XPAR_ADC_SPI_DEVICE_ID
#define BUFFER_SIZE 4

void adc_init();

int init_adc_spi(XSpi * spi);
void write_adc_spi(XSpi * spi, u8 address, u8 data);
short int read_adc_spi(XSpi * spi, u8 address, u8 data);
int configure_adc( XSpi * spi );
int set_pattern(XSpi * spi, unsigned short int pattern );
void disable_pattern(XSpi * spi);

#endif
