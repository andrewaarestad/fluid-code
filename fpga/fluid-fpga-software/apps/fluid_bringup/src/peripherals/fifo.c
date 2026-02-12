
#include "fifo.h"
#include <xllfifo.h>
#include "xspi_l.h"
#include "xstatus.h"
#include <stdio.h>


XLlFifo fifo_channel_1;
XLlFifo fifo_channel_2;


int init_fifo(XLlFifo *xllfifoPtr, int channel){
	XLlFifo_Config *CfgPtr;
   int status;

   if( channel == 1){
     // Get pointer to DMA configuration
     CfgPtr = XLlFfio_LookupConfig(XPAR_FIFO_CHANNEL_1_DEVICE_ID);
     if(!CfgPtr){
       print("Error looking for FIFO config\n\r");
       return XST_FAILURE;
     }
     // Initialize the DMA handle
     status = XLlFifo_CfgInitialize(xllfifoPtr,CfgPtr, XPAR_FIFO_CHANNEL_1_BASEADDR);
     if(status != XST_SUCCESS){
       print("Error initializingFIFO\n\r");
      return XST_FAILURE;
     }
   } else {
     // Get pointer to DMA configuration
     CfgPtr = XLlFfio_LookupConfig(XPAR_FIFO_CHANNEL_2_DEVICE_ID);
     if(!CfgPtr){
       print("Error looking for FIFO config\n\r");
       return XST_FAILURE;
     }
     // Initialize the DMA handle
     status = XLlFifo_CfgInitialize(xllfifoPtr,CfgPtr, XPAR_FIFO_CHANNEL_2_BASEADDR);
     if(status != XST_SUCCESS){
       print("Error initializingFIFO\n\r");
       return XST_FAILURE;
     }     
   }

   //disable the interrupts
   XLlFifo_IntDisable(xllfifoPtr, XLLF_INT_ALL_MASK);

   // reset Rx & Tx channels
   XLlFifo_Reset(xllfifoPtr);

   return XST_SUCCESS;
}


void fifo_init()
{

    int Status;

    // Sets up FIFO
    Status = init_fifo(&fifo_channel_1, 1);
    if (Status != XST_SUCCESS) {
        printf("Failed to init FIFO 1!\n");
    }
    Status = init_fifo(&fifo_channel_2, 2);
    if (Status != XST_SUCCESS) {
        printf("Failed to init FIFO 2!\n");
    }
}

void fifo_reset()
{
  // Resets FIFO
  XLlFifo_Reset(&fifo_channel_1);
  XLlFifo_Reset(&fifo_channel_2);
}

int fifo_get_channel_1_num_bytes()
{
    return XLlFifo_RxGetLen(&fifo_channel_1);
}

int fifo_get_channel_2_num_bytes()
{
    return XLlFifo_RxGetLen(&fifo_channel_2);
}

void fifo_read_channel_1(int *buffer)
{
    XLlFifo_Read(&fifo_channel_1, buffer, fifo_get_channel_1_num_bytes());
}

void fifo_read_channel_2(int *buffer)
{
    XLlFifo_Read(&fifo_channel_2, buffer, fifo_get_channel_2_num_bytes());
}