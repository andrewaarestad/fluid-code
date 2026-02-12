#ifndef FLASH_BOOT_CONTROLLER_H
#define FLASH_BOOT_CONTROLLER_H

#include <stdint.h>

int flash_boot_controller_run(uint32_t *start_address, int *lines_processed);

#endif
