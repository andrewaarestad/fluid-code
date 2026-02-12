#include "bootloader_flash.h"
#include <xilisf.h>     /* Serial Flash Library header file */
#include "srec.h"
#include <string.h>
#include "errors.h"
#include "config.h"

/*
 * The following variables are shared between non-interrupt processing and
 * interrupt processing such that they must be global.
 */
volatile static int TransferInProgress;


/*
 * The user needs to allocate a buffer to be used by the In-system and Serial
 * Flash Library to perform any read/write operations on the Serial Flash
 * device.
 * User applications must pass the address of this memory to the Library in
 * Serial Flash Initialization function, for the Library to work.
 * For Write operations:
 * - The size of this buffer should be equal to the Number of bytes to be
 * written to the Serial Flash + XISF_CMD_MAX_EXTRA_BYTES.
 * - The size of this buffer should be large enough for usage across all the
 * applications that use a common instance of the Serial Flash.
 * - A minimum of one byte and a maximum of ISF_PAGE_SIZE bytes can be written
 * to the Serial Flash, through a single Write operation.
 * The size of this buffer should be equal to XISF_CMD_MAX_EXTRA_BYTES, if the
 * application only reads from the Serial Flash (no write operations).
 */
u8 IsfWriteBuffer[XISF_CMD_SEND_EXTRA_BYTES];


/*
 * Buffer used during Read transactions.
 */
u8 ReadBuffer[ISF_PAGE_SIZE + XISF_CMD_SEND_EXTRA_BYTES];


/* Data structures */
static uint8_t sr_buf[SREC_MAX_BYTES];
static uint8_t sr_data_buf[SREC_DATA_MAX_BYTES];

static uint8_t *flbuf;
static srec_info_t srinfo;

/*
 * The instances to support the device drivers are global such that they
 * are initialized to zero each time the program runs. They could be local
 * but should at least be static so they are zeroed.
 */
static XIsf Isf;
static XSpi Spi;


XIsf_ReadParam ReadParam;


int bootloader_flash_init()
{
    int Status;

    /*
     * Initialize the SPI driver so that it's ready to use,
     * specify the device ID that is generated in xparameters.h.
     */
    Status = XSpi_Initialize(&Spi, SPI_DEVICE_ID);
    if(Status != XST_SUCCESS) {
            return XST_FAILURE;
    }
    /*
     * Start the SPI driver so that interrupts and the device are enabled.
     */
    XSpi_Start(&Spi);
    XSpi_IntrGlobalDisable(&Spi);

    /*
     * Initialize the Serial Flash Library.
     */
    Status = XIsf_Initialize(&Isf, &Spi, ISF_SPI_SELECT, IsfWriteBuffer);
    if(Status != XST_SUCCESS) {
            return XST_FAILURE;
    }

    return 0;
}


uint8_t bootloader_flash_load_srec(uint32_t *start_address, int *lines_processed)
{
    uint8_t ret;
    int8_t done = 0;

    *lines_processed = 0;

    flbuf = (uint8_t*)FLASH_IMAGE_BASEADDR;
    
    srinfo.sr_data = sr_data_buf;
    
    while (!done) {
        if ((ret = flash_get_srec_line (sr_buf)) != 0) 
            return ret;

        (*lines_processed) = (*lines_processed) + 1;
        if ((ret = decode_srec_line (sr_buf, &srinfo)) != 0)
            return ret;
        
#ifdef VERBOSE
        display_progress (srec_line);
#endif
        switch (srinfo.type) {
            case SREC_TYPE_0:
                break;
            case SREC_TYPE_1:
            case SREC_TYPE_2:
            case SREC_TYPE_3:
                memcpy ((void*)srinfo.addr, (void*)srinfo.sr_data, srinfo.dlen);
                break;
            case SREC_TYPE_5:
                break;
            case SREC_TYPE_7:
            case SREC_TYPE_8:
            case SREC_TYPE_9:
                *start_address = (uint32_t)srinfo.addr;
                done = 1;
                ret = 0;
                break;
        }
    }


    return 0;
}


uint8_t flash_get_srec_line (uint8_t *buf)
{
    int Status;
	uint8_t c;
    int count = 0;

    while (1) {
    	TransferInProgress = TRUE;

    	/*
		 * Set the
		 * - Address in the Serial Flash where the data is to be read from.
		 * - Number of bytes to be read from the Serial Flash.
		 * - Read Buffer to which the data is to be read.
		 */
    	ReadParam.Address = (int)flbuf++;
    	ReadParam.NumBytes = 1;
    	ReadParam.ReadPtr = ReadBuffer;


    	Status = XIsf_Read(&Isf, XISF_READ, (void*) &ReadParam);
    	if(Status != XST_SUCCESS) {
    		return XST_FAILURE;
    	}


    	bootloader_flash_wait_for_flash_not_busy();
        c  = ReadBuffer[XISF_CMD_SEND_EXTRA_BYTES];

        if (c == 0xD) {
            /* Eat up the 0xA too */
        	TransferInProgress = TRUE;
        	ReadParam.Address = (int)flbuf++;
        	ReadParam.NumBytes = 1;
        	ReadParam.ReadPtr = ReadBuffer;

        	XIsf_Read(&Isf, XISF_READ, (void*) &ReadParam);
        	bootloader_flash_wait_for_flash_not_busy();
        	c  = ReadBuffer[XISF_CMD_SEND_EXTRA_BYTES];

            return 0;
        }
        
        *buf++ = c;
        count++;
        if (count > SREC_MAX_BYTES) 
            return LD_SREC_LINE_ERROR;
    }
}

int bootloader_flash_wait_for_flash_not_busy(void)
{
	int Status;
	u8 StatusReg;

	while(1) {

		/*
		 * Get the Status Register.
		 */
		TransferInProgress = TRUE;
		Status = XIsf_GetStatus(&Isf, ReadBuffer);
		if(Status != XST_SUCCESS) {
			return XST_FAILURE;
		}


		/*
		 * Check if the Serial Flash is ready to accept the next
		 * command. If so break.
		 */
		StatusReg = ReadBuffer[BYTE2];
		if((StatusReg & XISF_SR_IS_READY_MASK) == 0) {
			break;
		}
	}

	return XST_SUCCESS;
}