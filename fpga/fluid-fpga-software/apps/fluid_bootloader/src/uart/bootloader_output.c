#include "xparameters.h"
#include "platform_config.h"
#include "errors.h"
#include <stdio.h>
#include <stdint.h>
#include "config.h"
#include "packet_type_bootloader_heartbeat.h"

#ifdef STDOUT_IS_16550
#include "xuartns550_l.h"
#endif


#define CR       13





#ifdef __cplusplus
extern "C" {
#endif

extern void outbyte(char c); 

#ifdef __cplusplus
}
#endif


uint8_t output_packet_buffer[100];



static char *errors[] = { 
    "",
    "Error while copying executable image into RAM",
    "Error while reading an SREC line from flash",
    "SREC line is corrupted",
    "SREC has invalid checksum."
};


void bootloader_output_init()
{
    /* if we have a uart 16550, then that needs to be initialized */
#ifdef STDOUT_IS_16550
    XUartNs550_SetBaud(STDOUT_BASEADDR, XPAR_XUARTNS550_CLOCK_HZ, 9600);
    XUartNs550_SetLineControlReg(STDOUT_BASEADDR, XUN_LCR_8_DATA_BITS);
#endif
}


void bootloader_output_handle_error(int error, int srec_line)
{
	if (error > LD_SREC_LINE_ERROR) {
        print ("ERROR in SREC line: ");
        putnum (srec_line);
        print (errors[error]);    
    } else {
        print ("ERROR: ");
        print (errors[error]);
    }
}

void bootloader_output_display_progress(uint32_t count)
{
    /* Send carriage return */
    outbyte (CR);  
    print  ("Bootloader: Processed (0x)");
    putnum (count);
    print (" S-records");
}

void bootloader_output_start_flash_boot()
{
	print ("Loading SREC image from flash @ address: ");    
    putnum (FLASH_IMAGE_BASEADDR);
    print ("\r\n");    
}

void bootloader_output_start_init()
{
	#ifdef VERBOSE    
    print ("\r\nSREC SPI Bootloader\r\n");
	#endif
}

void bootloader_output_booting_address(uint32_t address)
{
    #ifdef VERBOSE
    print ("\r\nExecuting program starting at address: ");
    putnum ((uint32_t)laddr);
    print ("\r\n");
    #endif
}

static void output_bytes(uint8_t *buffer, int length)
{
    int ii;
    for (ii=0; ii<length; ii++) {
       printf("%c", buffer[ii]);
   }
}

void bootloader_output_heartbeat()
{
    // TODO: FILL FPGA IMAGE VERSION AND BOOTLOADER VERSION
    int length = packet_type_bootloader_heartbeat_encode(1,1,output_packet_buffer);

    output_bytes(output_packet_buffer, length);
}

