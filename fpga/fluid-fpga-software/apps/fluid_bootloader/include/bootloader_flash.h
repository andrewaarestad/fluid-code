#ifndef BOOTLOADER_FLASH_H
#define BOOTLOADER_FLASH_H

#include <stdint.h>





/* Declarations for ISF/SPI */
// #warning "Set your Device ID here, as defined in xparameters.h"
#define SPI_DEVICE_ID		XPAR_AXI_QUAD_SPI_DEVICE_ID

/*
 * The following constant defines the slave select signal that is used to
 * to select the Flash device on the SPI bus, this signal is typically
 * connected to the chip select of the device.
 */
#define ISF_SPI_SELECT		0x01

/*
 * Number of bytes per page in the flash device.
 */
#define ISF_PAGE_SIZE		256



int bootloader_flash_init();
uint8_t bootloader_flash_load_srec (uint32_t *start_address, int *lines_processed);
uint8_t flash_get_srec_line (uint8_t *buf);
int bootloader_flash_wait_for_flash_not_busy(void);


#endif
