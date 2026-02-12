#ifndef UART_BOOT_CONTROLLER_H
#define UART_BOOT_CONTROLLER_H

#include <stdint.h>

int uart_boot_controller_run(uint32_t *start_address, int *lines_processed);


#endif
