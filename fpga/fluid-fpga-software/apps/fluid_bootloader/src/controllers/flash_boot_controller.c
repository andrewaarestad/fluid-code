
#include "flash_boot_controller.h"
#include "bootloader_output.h"
#include "bootloader_flash.h"


int flash_boot_controller_run(uint32_t *start_address, int *lines_processed)
{
    uint8_t ret;

    ret = bootloader_flash_init();

    if (ret != 0) {
        bootloader_output_start_flash_boot();
        ret = bootloader_flash_load_srec(start_address, lines_processed);
    }

    return ret;
}