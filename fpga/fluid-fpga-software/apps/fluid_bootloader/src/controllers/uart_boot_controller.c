
#include "uart_boot_controller.h"
#include "bootloader_output.h"
#include "bootloader_flash.h"

int uart_boot_controller_run(uint32_t *start_address, int *lines_processed)
{
    uint8_t ret;

    ret = bootloader_flash_init();

    if (ret != 0) {


    	while(1) {

    		bootloader_output_heartbeat();

    	}

    }

    return ret;
}