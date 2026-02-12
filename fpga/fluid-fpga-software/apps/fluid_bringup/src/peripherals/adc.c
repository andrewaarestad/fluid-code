#include "xparameters.h"
#include <stdio.h>
#include "adc.h"
#include "xspi.h"
#include "microblaze_sleep.h"

unsigned short WriteBuffer[BUFFER_SIZE];
unsigned short ReadBuffer[BUFFER_SIZE];


XSpi adc_spi;

int init_adc_spi(XSpi * spi){
  
  XSpi_Config *ConfigPtr;
  int Status;
  // unsigned int mask;

  // Initialize the SPI driver so that it is  ready to use.
  ConfigPtr = XSpi_LookupConfig(ADC_SPI_ID);
  if (ConfigPtr == NULL) {
    printf("Device not found\n");
    return XST_DEVICE_NOT_FOUND;
  }
  
  // Initialize
  Status = XSpi_CfgInitialize(spi, ConfigPtr,
                              ConfigPtr->BaseAddress);
  if (Status != XST_SUCCESS) {
    printf("Device not initialized\n");
    return XST_FAILURE;
  }

  // Set options
  XSpi_SetOptions(spi,XSP_MASTER_OPTION);
  
  // Select the slave on the SPI bus so that it can be
  // read and written using the SPI bus
  // mask = XSpi_GetSlaveSelect(spi);
  XSpi_GetSlaveSelect(spi);
  XSpi_SetSlaveSelect(spi, 1);

  // Start the SPI driver so that the device is enabled.
  Status = XSpi_Start(spi);
  if (Status != XST_SUCCESS) {
    printf("SPI not started\n");
    return XST_FAILURE;
  }

  // Disable Global interrupt to use polled mode operation
  XSpi_IntrGlobalDisable(spi);

  return XST_SUCCESS;
  
}

void write_adc_spi(XSpi * spi, u8 address, u8 data)
{

  // Write is defined by MSB equal to zero
  WriteBuffer[0] = (address & 0x7f);
  WriteBuffer[0] <<= 8;
  WriteBuffer[0] += data;

  // Writes data
  XSpi_Transfer(spi, (u8 *)WriteBuffer, (u8 *)ReadBuffer, 2);    

}


short int read_adc_spi(XSpi * spi, u8 address, u8 data)
{

  // Write is defined by MSB equal to one
  WriteBuffer[0] = 0x80 + (address & 0x7f);
  WriteBuffer[0] <<= 8;
  WriteBuffer[0] += data;

  // Writes data
  XSpi_Transfer(spi, (u8 *)WriteBuffer, (u8 *)ReadBuffer, 2);    

  return ReadBuffer[0];
}



int set_pattern(XSpi * spi, unsigned short int pattern )
{
  
  u8 data;

  data = (pattern & 0xff);
  write_adc_spi(spi, 4, data);

  data = ((pattern >> 8) & 0x3f) + 0x80;
  write_adc_spi(spi, 3, data);

  return 0;

}

void disable_pattern(XSpi * spi )
{
    write_adc_spi(spi, 3, 0);
}



int configure_adc( XSpi * spi )
{

  // Resets the ADC
  write_adc_spi(spi, 0, 0x80);

  // Sets chip to use 2's complement
  write_adc_spi(spi, 1, 0x20);

  // Sets chip to 2 lane, 12-bit mode, 4.5 mA drive strength
  write_adc_spi(spi, 2, 0x42);

  return 0;

}



void adc_init()
{
    int Status = init_adc_spi(&adc_spi);
    if (Status != XST_SUCCESS) {
        printf("Unable to initialize ADC SPI port!\n");
    }

    MB_Sleep(1000);
    configure_adc(&adc_spi);
    MB_Sleep(1);
}
