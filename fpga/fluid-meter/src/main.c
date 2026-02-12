#include <stdio.h>
#include "platform.h"
#include "xgpio.h"
#include "xparameters.h"
#include "xspi.h"
#include "xspi_l.h"
#include "xtmrctr.h"
#include "microblaze_sleep.h"
#include "adc.h"
#include <xllfifo.h>
#include "flow_measure.h"

#include "banner.h"

#define CORRECTION_FACTOR (0.3)
#define MA_NUMBER (5)
#define WINDOW_HALF_LENGTH 50
#define SOS 1460
#define SAMPLE_PERIOD 41666665

#define FLUID_0003

#ifdef FLUID_0003

#define FLUID_AXI_SPI_ADDRESS (0x44A40000)
#define FLUID_AXI_SPI_ADDRESS_DL (FLUID_AXI_SPI_ADDRESS + 8*4)

typedef struct {
  uint64_t timestamp:40;
  unsigned int pack_01:24;
  int flow_rate;
  int64_t total_flow:40;
  int pack_02:24;
  short unsigned int offset; 
  uint64_t magnitude;
} results_t;

void update_results ( results_t * flow_results )
{

  int i;
  //  for( i = 0 ; i < 5 ; i++ ){
  //    Xil_Out32(FLUID_AXI_SPI_ADDRESS + 4*i, ()
  //  }
  memcpy((void*)FLUID_AXI_SPI_ADDRESS, (void*) flow_results, sizeof(results_t));
  
  Xil_Out32(FLUID_AXI_SPI_ADDRESS_DL, 0x0);
  Xil_Out32(FLUID_AXI_SPI_ADDRESS_DL, 0x1);
  Xil_Out32(FLUID_AXI_SPI_ADDRESS_DL, 0x0);
}

results_t flow_results;
#endif

//#define RECONFIGURABLE 1
//#define RESEARCH_MODE 1

void print(char *str);

XGpio board_gpio;
XGpio pulser_gpio;
XGpio control_gpio;
XGpio trigger_gpio;
XGpio trigger_gate_gpio;
XGpio pulser_config;
XGpio pulser_update;
XGpio power_gate;
XGpio sys_rdy;
XGpio_Config GPIO_0_conf;

XLlFifo fifo_channel_1;
XLlFifo fifo_channel_2;
XSpi spi;

XTmrCtr TimerCounter;

int adc_data_channel1a[4050];
int adc_data_channel2a[4050];
int adc_data_channel1b[4050];
int adc_data_channel2b[4050];

int adc_data_tempa[4050];
int adc_data_tempb[4050];

int kernel[128];
int out[5000];

float flow;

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

void upstream_measurement(u8 * buffer){

  int channel_1_bytes, channel_2_bytes;  

  // Resets FIFO
  XLlFifo_Reset(&fifo_channel_1);
  XLlFifo_Reset(&fifo_channel_2);
    
  // Enables TX on Channel 1
  XGpio_DiscreteSet(&trigger_gate_gpio, 1, 0x1);
  XGpio_DiscreteSet(&trigger_gate_gpio, 2, 0x0);
  
  
  // Triggers
  XGpio_DiscreteSet(&trigger_gpio, 1, 0x1);
  
  // Gets Amount of data in the FIFO
  channel_2_bytes =0 ;
  while (channel_2_bytes < (4000*4)){
    channel_2_bytes = XLlFifo_RxGetLen(&fifo_channel_2);
    channel_1_bytes = XLlFifo_RxGetLen(&fifo_channel_1);
  }
      
  // Turns off trigger
  XGpio_DiscreteSet(&trigger_gpio, 1, 0x0);
  
  //  XLlFifo_Read(&fifo_channel_2, (u8 *)adc_data_channel2a, channel_2_bytes);
  XLlFifo_Read(&fifo_channel_2, buffer, channel_2_bytes);
}

void downstream_measurement(u8 * buffer){

  int channel_1_bytes, channel_2_bytes;  
  // Resets FIFO
  XLlFifo_Reset(&fifo_channel_1);
  XLlFifo_Reset(&fifo_channel_2);
  
  // Enables TX on Channel 1
  XGpio_DiscreteSet(&trigger_gate_gpio, 1, 0x0);
  XGpio_DiscreteSet(&trigger_gate_gpio, 2, 0x1);

  // Triggers
  XGpio_DiscreteSet(&trigger_gpio, 1, 0x1);
  
  // Gets Amount of data in the FIFO
  channel_2_bytes =0 ;
  while (channel_2_bytes < (4000*4)){
    channel_2_bytes = XLlFifo_RxGetLen(&fifo_channel_2);
    channel_1_bytes = XLlFifo_RxGetLen(&fifo_channel_1);
  }
  
  // Turns off trigger
  XGpio_DiscreteSet(&trigger_gpio, 1, 0x0);
  
  //  XLlFifo_Read(&fifo_channel_1, (u8 *)adc_data_channel1b, channel_1_bytes);
  XLlFifo_Read(&fifo_channel_1, buffer, channel_1_bytes);


}


void configure_pulser( XGpio * config, XGpio * update, float freq, int num_cycles){
  
  unsigned short int phase_step;
  unsigned short int duration;

  phase_step = (int) ( ((float) (1<<16)) / (25.0/freq));
  num_cycles = (int) (25.0 / freq * num_cycles);

  XGpio_DiscreteSet(config, 1, phase_step);
  XGpio_DiscreteSet(config, 2, num_cycles);
  MB_Sleep(1);
  XGpio_DiscreteSet(update, 1, 1);
  XGpio_DiscreteSet(update, 1, 0);  

}


int main()
{

  uint64_t timestamp = 0;
  int64_t total_flow = 0;
  float ma[MA_NUMBER] = {0};
  int i,j,k;
  j = 0;
  flow_result flow_estimate_1, flow_estimate_2;

  int Status;
  int channel_1_bytes, channel_2_bytes;
  int sample;
  unsigned short int adc_reg;
  unsigned short int pattern;

  float center_frequency;
  int number_cycles;
  int tx_count = 1;
  int gated = 0;
  int alternate = 0;
  int max_index;
  int max_value;
  int window_start;
  int window_end;
  int debug = 0;

  // Sets default frequency and cycles
  center_frequency = 1.0;
  number_cycles = 6;

  // Configures Board GPIOs
  GPIO_0_conf.BaseAddress = XPAR_BOARD_GPIO_BASEADDR;
  GPIO_0_conf.DeviceId = XPAR_BOARD_GPIO_DEVICE_ID;
  GPIO_0_conf.InterruptPresent = XPAR_BOARD_GPIO_INTERRUPT_PRESENT;
  GPIO_0_conf.IsDual = XPAR_BOARD_GPIO_IS_DUAL;

  //Initialize the XGpio instance
  XGpio_CfgInitialize(&board_gpio, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

  // Configures Control GPIOs
  GPIO_0_conf.BaseAddress = XPAR_CONTROL_GPIO_BASEADDR;
  GPIO_0_conf.DeviceId = XPAR_CONTROL_GPIO_DEVICE_ID;
  GPIO_0_conf.InterruptPresent = XPAR_CONTROL_GPIO_INTERRUPT_PRESENT;
  GPIO_0_conf.IsDual = XPAR_CONTROL_GPIO_IS_DUAL;

  //Initialize the XGpio instance
  XGpio_CfgInitialize(&control_gpio, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

  // Configures Trigger GPIOs
  GPIO_0_conf.BaseAddress = XPAR_ENABLE_TRIGGER_BASEADDR;
  GPIO_0_conf.DeviceId = XPAR_ENABLE_TRIGGER_DEVICE_ID;
  GPIO_0_conf.InterruptPresent = XPAR_ENABLE_TRIGGER_INTERRUPT_PRESENT;
  GPIO_0_conf.IsDual = XPAR_ENABLE_TRIGGER_IS_DUAL;

  //Initialize the XGpio instance
  XGpio_CfgInitialize(&trigger_gpio, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

  // Configures Trigger GPIOs
  GPIO_0_conf.BaseAddress = XPAR_TRIGGER_GATE_BASEADDR;
  GPIO_0_conf.DeviceId = XPAR_TRIGGER_GATE_DEVICE_ID;
  GPIO_0_conf.InterruptPresent = XPAR_TRIGGER_GATE_INTERRUPT_PRESENT;
  GPIO_0_conf.IsDual = XPAR_TRIGGER_GATE_IS_DUAL;

  //Initialize the XGpio instance
  XGpio_CfgInitialize(&trigger_gate_gpio, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

  // Configures Pulser Configuration
  GPIO_0_conf.BaseAddress = XPAR_PULSER_CONFIG_BASEADDR;
  GPIO_0_conf.DeviceId = XPAR_PULSER_CONFIG_DEVICE_ID;
  GPIO_0_conf.InterruptPresent = XPAR_PULSER_CONFIG_INTERRUPT_PRESENT;
  GPIO_0_conf.IsDual = XPAR_PULSER_CONFIG_IS_DUAL;

  //Initialize the XGpio instance
  XGpio_CfgInitialize(&pulser_config, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

  // Configures Pulser Update
  GPIO_0_conf.BaseAddress = XPAR_PULSER_UPDATE_BASEADDR;
  GPIO_0_conf.DeviceId = XPAR_PULSER_UPDATE_DEVICE_ID;
  GPIO_0_conf.InterruptPresent = XPAR_PULSER_UPDATE_INTERRUPT_PRESENT;
  GPIO_0_conf.IsDual = XPAR_PULSER_UPDATE_IS_DUAL;

  //Initialize the XGpio instance
  XGpio_CfgInitialize(&pulser_update, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

  // Configures Pulser Update
  GPIO_0_conf.BaseAddress = XPAR_PS_GATE_GPIO_BASEADDR;
  GPIO_0_conf.DeviceId = XPAR_PS_GATE_GPIO_DEVICE_ID;
  GPIO_0_conf.InterruptPresent = XPAR_PS_GATE_GPIO_INTERRUPT_PRESENT;
  GPIO_0_conf.IsDual = XPAR_PS_GATE_GPIO_IS_DUAL;

  //Initialize the XGpio instance
  XGpio_CfgInitialize(&power_gate, &GPIO_0_conf, GPIO_0_conf.BaseAddress);
#ifdef FLUID_0003
  // Configures Sys Ready Pin
  GPIO_0_conf.BaseAddress = XPAR_SYS_RDY_BASEADDR;
  GPIO_0_conf.DeviceId = XPAR_SYS_RDY_DEVICE_ID;
  GPIO_0_conf.InterruptPresent = XPAR_SYS_RDY_INTERRUPT_PRESENT;
  GPIO_0_conf.IsDual = XPAR_SYS_RDY_IS_DUAL;

  //Initialize the XGpio instance
  XGpio_CfgInitialize(&sys_rdy, &GPIO_0_conf, GPIO_0_conf.BaseAddress);
#endif

  // Sets up timer
  Status = XTmrCtr_Initialize(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID);
  if (Status != XST_SUCCESS) {
    printf("Failed to init the timer!\n");
  }
  XTmrCtr_SetOptions(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID,
                     XTC_AUTO_RELOAD_OPTION | XTC_DOWN_COUNT_OPTION);

  XTmrCtr_SetResetValue(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID, SAMPLE_PERIOD);




  // Sets up FIFO
  Status = init_fifo(&fifo_channel_1, 1);
  if (Status != XST_SUCCESS) {
    printf("Failed to init FIFO 1!\n");
  }
  Status = init_fifo(&fifo_channel_2, 2);
  if (Status != XST_SUCCESS) {
    printf("Failed to init FIFO 2!\n");
  }

  init_platform();
  
#ifdef RECONFIGURABLE
  printf("\033[2J");
  printf("%s",banner);

  printf("\nEnter Transducer Frequency (MHz): ");
  scanf("%f", &center_frequency);
  printf("\nEnter Number of Excitation Cycles: ");
  scanf("%d", &number_cycles);

  // Puts reasonable checks on these values
  if( (center_frequency < 0.5) || (center_frequency > 10) ){
    printf("Invalid Center Frequency!\n");
    while(1);
  }
  if( (number_cycles < 1) || (number_cycles > 200) ){
    printf("Invalid number of cycles!\n");
    while(1);
  }

  printf("Running experiment at %f MHz with %d cycles.\n", center_frequency, number_cycles);
#endif

  Status = init_adc_spi(&spi);
  if (Status != XST_SUCCESS) {
    printf("Unable to initialize ADC SPI port!\n");
  }
  
  // Configures the pulsers
  configure_pulser( &pulser_config, &pulser_update, center_frequency, number_cycles);

  // Enables Power and Pulsers
  XGpio_DiscreteWrite(&control_gpio, 1, 0x1);
  XGpio_DiscreteWrite(&control_gpio, 2, 0x1);

  MB_Sleep(1000);
  //  enable_pulser();
  
  // Configures the ADC
  configure_adc(&spi);
  //  set_pattern(&spi, 0x10);
  MB_Sleep(1);

  // Starts the timer
  XTmrCtr_Start(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID);
#ifdef FLUID_0003
  // Writes test values to AXI SPI interface
  flow_results.timestamp = 0x123456789A;
  flow_results.flow_rate = 0x12345678;
  flow_results.total_flow = 0xA987654321;
  flow_results.offset = 0x1234;

  //  Xil_Out32(0x44A40000, 0xffffffff);
  memcpy((void*)0x44A40000, (void*) &flow_results, sizeof(results_t));
  
  Xil_Out32(0x44A40000 + 6*4, 0x0);
  Xil_Out32(0x44A40000 + 6*4, 0x1);
  Xil_Out32(0x44A40000 + 6*4, 0x0);
#endif

  while(1){

    configure_pulser( &pulser_config, &pulser_update, center_frequency, number_cycles);

    //    XGpio_DiscreteWrite(&power_gate, 1, 0x1);
    
    // Toggles LEDs
    //    XGpio_DiscreteWrite(&board_gpio, 1, alternate);
    //    alternate = alternate  == 0 ? 1 : 0;

    XGpio_DiscreteWrite(&board_gpio, 1, 1);
    for( i = 0 ; i < 32 ; i++ ){

        upstream_measurement(adc_data_tempa);
        downstream_measurement(adc_data_tempb);

        fluid_capture_measurements(adc_data_tempa, adc_data_tempb);

//      if( i == 0 ){
//        upstream_measurement(adc_data_channel2a);
//        downstream_measurement(adc_data_channel1b);
//      }else {
//        upstream_measurement(adc_data_tempa);
//        downstream_measurement(adc_data_tempb);
//        for( j = 0 ; j < 4000 ; j++){
//          adc_data_channel2a[j] += adc_data_tempa[j];
//          adc_data_channel1b[j] += adc_data_tempb[j];
//        }
//      }
    }
    
    fluid_update_state();

//    for( j = 0 ; j < 4000 ; j++){
//      adc_data_channel2a[j] >>= 5;
//      adc_data_channel1b[j] >>= 5;
//    }
    
    XGpio_DiscreteWrite(&board_gpio, 1, 0);
    
    // Finds peak
    max_index = 0;
    max_value = -10000;
    for(i = 1900; i < 2500 ; i ++){
      if(adc_data_channel2a[i] > max_value){
	max_value = adc_data_channel2a[i];
	max_index = i;
      }
    }
    
    // Creates dynamic window
    window_start = max_index - WINDOW_HALF_LENGTH - 25;
    window_end = max_index + WINDOW_HALF_LENGTH - 25;
    
    // Calculates Flow
    flow_estimate_1 = estimate_flow(adc_data_channel2a, adc_data_channel1b, 4000, window_start, window_end, 1.0e6, 25e6, SOS);

    // Temporary correction
    flow_estimate_1.flow_gpm *= CORRECTION_FACTOR;

    for( i = 1 ; i < MA_NUMBER; i++){
      ma[i] = ma[i - 1];
    }
    ma[0] = flow_estimate_1.flow_gpm;

    flow_estimate_1.flow_gpm = 0;
    for( i = 0 ; i < MA_NUMBER ; i++ ){
      flow_estimate_1.flow_gpm += ma[i];
    }
    flow_estimate_1.flow_gpm /= MA_NUMBER;
    
    // Prints Marker
    printf("<-->\n");
    
    // Prints internally calculated flow
    printf("%f, %lld + 1j*%lld, %lld, %lld, %d\n", flow_estimate_1.flow_gpm, 
           flow_estimate_1.flow_stats.correlation.real,
           flow_estimate_1.flow_stats.correlation.imag,
           flow_estimate_1.flow_stats.mag_a,
           flow_estimate_1.flow_stats.mag_b,
	   max_index);
#ifdef RESEARCH_MODE
    /*    
    // Prints Channel 1a Data
    for( i = 0 ; i < 4000; i++ ){
      printf("%d,", adc_data_channel1a[i]);
    }
    printf("\n");
    */
    // Prints Channel 2a Data
    for( i = 0 ; i < 4000; i++ ){
      printf("%d,", adc_data_channel2a[i]);
    }
    printf("\n");

    // Prints Channel 1b Data
    for( i = 0 ; i < 4000; i++ ){
      printf("%d,", adc_data_channel1b[i]);
    }
    printf("\n");
    /*
    // Prints Channel 2b Data
    for( i = 0 ; i < 4000; i++ ){
      printf("%d,", adc_data_channel2b[i]);
    }
    printf("\n");
    */
#endif
#ifdef FLUID_0003
    // Updates SPI Module with data
    timestamp += 0x8000;
    flow_results.timestamp = timestamp;
    flow_results.flow_rate = (int)(0x10000 * flow_estimate_1.flow_gpm);
    total_flow += ((flow_estimate_1.flow_gpm * (0.5 / 60.0)) * 0x10000);
    flow_results.total_flow = total_flow;
    flow_results.offset = max_index;
    flow_results.magnitude = flow_estimate_1.flow_stats.mag_a;
    update_results( &flow_results );

    // Signals that system is running
    XGpio_DiscreteWrite(&sys_rdy, 1, 0x1);

    while(XTmrCtr_IsExpired(&TimerCounter, XPAR_AXI_TIMER_0_DEVICE_ID) == 0);

    Status = *((unsigned int *)XPAR_AXI_TIMER_0_BASEADDR);
    *((unsigned int *)XPAR_AXI_TIMER_0_BASEADDR) = Status;
#endif
  }

  disable_power();

  
  cleanup_platform();
  return 0;
}
