
#ifndef FPGABOOTCONTROLLER_H
#define FPGABOOTCONTROLLER_H

#include <fbsp.h>

typedef enum {
  FPGA_UNINITIALIZED,
  FPGA_BRINGUP_WAITING_FOR_CGEN_LOCKED,
  FPGA_BRINGUP_WAITING_FOR_INITB,
  FPGA_BRINGUP_TRANSFERRING_IMAGE,
  FPGA_BRINGUP_WAITING_FOR_DONE,
  FPGA_BRINGUP_WAITING_FOR_PACKET,
  FPGA_BRINGUP_TRANSFERRING_SREC,
  FPGA_BRINGUP_WAITING_FOR_BOOT_COMPLETE,
  FPGA_READY,
  FPGA_BOOT_FAILED
} fpga_state_t;

typedef enum {
	FPGA_BOOT_TYPE_MASTER_SPI,
	FPGA_BOOT_TYPE_SLAVE_SERIAL
} fpga_boot_type_t;



class FpgaBootController
{
  public:

    FpgaBootController();

    static void init();
    static void tick_loop();
    static void tick_1hz();

    static fpga_state_t get_state();
    static void assertSoftReset();
    static void clearSoftReset();
    static void boot();

    static bool readyToBootSrec();
    static void heartbeatPacketReceived();
    static void bootloaderBootCompletePacketReceived();


  private:

    static void bootFromFpgaFlash();
    static void bootFromP1Flash();

    static void masterSpiBootTick();
    static void slaveSerialBootTick();


};

#endif
