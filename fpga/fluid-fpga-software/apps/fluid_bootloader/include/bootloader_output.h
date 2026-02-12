#ifndef BOOTLOADER_OUTPUT_H
#define BOOTLOADER_OUTPUT_H

#include <stdint.h>


void bootloader_output_init();
void bootloader_output_handle_error(int error, int srec_line);
void bootloader_output_display_progress(uint32_t count);
void bootloader_output_start_flash_boot();
void bootloader_output_start_init();
void bootloader_output_booting_address(uint32_t address);
void bootloader_output_heartbeat();


#endif
