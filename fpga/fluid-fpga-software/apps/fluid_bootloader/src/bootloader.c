///////////////////////////////28 Mar 2012 robn//////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////
//
// Copyright (c) 2009 Xilinx, Inc. All Rights Reserved.
//
// You may copy and modify these files for your own internal use solely with
// Xilinx programmable logic devices and  Xilinx EDK system or create IP
// modules solely for Xilinx programmable logic devices and Xilinx EDK system.
// No rights are granted to distribute any files unless they are distributed in
// Xilinx programmable logic devices.
//
/////////////////////////////////////////////////////////////////////////////////

/*
 *      Simple SREC Bootloader
 *      This simple bootloader is provided with Xilinx EDK for you to easily re-use in your
 *      own software project. It is capable of booting an SREC format image file 
 *      (Mototorola S-record format), given the location of the image in memory.
 *      In particular, this bootloader is designed for images stored in non-volatile flash
 *      memory that is addressable from the processor. 
 *
 *      Please modify the define "FLASH_IMAGE_BASEADDR" in the blconfig.h header file 
 *      to point to the memory location from which the bootloader has to pick up the 
 *      flash image from.
 *
 *      You can include these sources in your software application project in SDK and 
 *      build the project for the processor for which you want the bootload to happen.
 *      You can also subsequently modify these sources to adapt the bootloader for any
 *      specific scenario that you might require it for.
 *
 */


#include <stdlib.h>
#include "config.h"
#include "flash_boot_controller.h"
#include "uart_boot_controller.h"
#include "bootloader_output.h"


/* We don't use interrupts/exceptions. 
   Dummy definitions to reduce code size on MicroBlaze */
#ifdef __MICROBLAZE__
void _interrupt_handler () {}
void _exception_handler () {}
void _hw_exception_handler () {}
#endif




void boot_from_address(uint32_t address)
{

    void (*entry)();

    entry = (void (*)())address;

    bootloader_output_booting_address(address);

    (*entry)();                 
  
}




int main()
{
    uint32_t start_address;
    int ret;
    int lines_processed = 0;

    bootloader_output_init();
    bootloader_output_start_init();

    if (BOOT_MODE == BOOT_MODE_BOOT_FROM_FLASH) {

        ret = flash_boot_controller_run(&start_address, &lines_processed);

    } else {

        ret = uart_boot_controller_run(&start_address, &lines_processed);

    }


    if (ret != 0) {
        bootloader_output_handle_error(ret, lines_processed);
    } else {
        boot_from_address(start_address);
    }

    return 0;
}


