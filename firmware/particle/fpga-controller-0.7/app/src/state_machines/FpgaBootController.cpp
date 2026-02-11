
#include "FpgaBootController.h"

#include "FpgaSpiInterface.h"
#include "Particle.h"
#include "fluid_board.h"
#include "fluid_config.h"
#include "FluidLogging.h"
#include "Scheduler.h"
//#include "FlashOperations.h"
#include "FpgaSrecController.h"
#include "LedController.h"
#include "FpgaRuntimeController.h"
#include "FlashScripts.h"

stored_fpga_image_info_t storedImageInfo;
int fpga_boot_retries;
int fpga_boot_seconds;

fpga_state_t _fpga_state;
fpga_boot_type_t _boot_type;


// ====================================================================
// PUBLIC FUNCTIONS
// ====================================================================

void FpgaBootController::init()
{
	_fpga_state = FPGA_UNINITIALIZED;
}

void FpgaBootController::assertSoftReset()
{
	digitalWrite(PIN_SOFTRESET, 0);
}

void FpgaBootController::clearSoftReset()
{
	digitalWrite(PIN_SOFTRESET, 1);
}

void FpgaBootController::boot()
{
	fpga_boot_retries = 0;

	FlashScripts::getStoredFirmwareImage(&storedImageInfo);

	if (!digitalRead(PIN_BOOT_MODE_JUMPER)) {
		LOG_INFO("Boot jumper detected, forcing master SPI boot");
		storedImageInfo.imageData.md5Valid = false;
	} else {
		LOG_INFO("Boot jumper not detected, attempting slave serial");
	}

	_fpga_state = FPGA_BRINGUP_WAITING_FOR_CGEN_LOCKED;
	digitalWrite(PIN_CGEN_RESET, 1);

	if (storedImageInfo.imageData.md5Valid){
		LOG_INFO("Booting Slave Serial...");
		bootFromP1Flash();
	} else {
		LOG_INFO("P1's image was invalid, Booting Master SPI...");
		bootFromFpgaFlash();
	}
}

void FpgaBootController::tick_loop()
{
	if (_fpga_state != FPGA_READY) {
		if (_boot_type == FPGA_BOOT_TYPE_MASTER_SPI){
			masterSpiBootTick();
		} else {
			slaveSerialBootTick();
		}
	} else {

		// do nothing, boot is complete

	}
}

void FpgaBootController::tick_1hz()
{
	if (_fpga_state != FPGA_BOOT_FAILED && _fpga_state != FPGA_UNINITIALIZED) {

		if (_fpga_state != FPGA_READY && _fpga_state != FPGA_BRINGUP_TRANSFERRING_IMAGE) {
			fpga_boot_seconds++;

			if (fpga_boot_seconds >= FPGA_BOOT_TIMEOUT_SEC) {
				LOG_INFO("TIMEOUT");
				fpga_boot_retries++;
				if (fpga_boot_retries < FPGA_BOOT_MAX_RETRIES) {
					boot();
				} else {
					LOG_INFO("FAILED");
					_fpga_state = FPGA_BOOT_FAILED;
					LedController::startControl();
					LedController::setColor(255,0,0);
				}
			}
		}

		if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_PACKET) {

			LOG_INFO("WAIT,%i,FPGA_BRINGUP_WAITING_FOR_PACKET", fpga_boot_seconds);

		} else if (_fpga_state == FPGA_BRINGUP_TRANSFERRING_SREC) {

			LOG_INFO("WAIT,%i,FPGA_BRINGUP_TRANSFERRING_SREC", fpga_boot_seconds);

		} else if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_CGEN_LOCKED) {

			LOG_INFO("WAIT,%i,FPGA_BRINGUP_WAITING_FOR_CGEN_LOCKED", fpga_boot_seconds);

		} else if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_INITB) {

			LOG_INFO("WAIT,%i,FPGA_BRINGUP_WAITING_FOR_INITB", fpga_boot_seconds);

		} else if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_DONE) {

			LOG_INFO("WAIT,%i,FPGA_BRINGUP_WAITING_FOR_DONE", fpga_boot_seconds);
		}

	} else {

		LOG_INFO("FpgaBootController::tick_1hz()");

	}

}

fpga_state_t FpgaBootController::get_state()
{
	return _fpga_state;
}



void FpgaBootController::bootFromFpgaFlash()
{
	LOG_INFO("MASTER_SPI,START");
	digitalWrite(PIN_FPGA_BOOT_MODE, LOW);
	_boot_type = FPGA_BOOT_TYPE_MASTER_SPI;
	fpga_boot_seconds = 0;
}

void FpgaBootController::bootFromP1Flash()
{
	LOG_INFO("SLAVE_SERIAL,START");
	digitalWrite(PIN_FPGA_BOOT_MODE, HIGH);
	_boot_type = FPGA_BOOT_TYPE_SLAVE_SERIAL;
	fpga_boot_seconds = 0;
}

bool FpgaBootController::readyToBootSrec()
{
	// nack'ing the packet should force the FPGA to boot from its own flash
	return _fpga_state == FPGA_BRINGUP_WAITING_FOR_PACKET && storedImageInfo.srecData.md5Valid;
}

void FpgaBootController::heartbeatPacketReceived()
{
	if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_PACKET) {
		if (storedImageInfo.srecData.md5Valid) {
			_fpga_state = FPGA_BRINGUP_TRANSFERRING_SREC;
			LOG_INFO("SREC Transfer started");
			FpgaSrecController::startSrecTransfer(&storedImageInfo);
		} else {
			LOG_ERROR("No valid SREC in flash, can't boot FPGA via srec...");
		}
	} else {
		LOG_INFO("Warning, unexpected heartbeat packet received");
	}
}

void FpgaBootController::bootloaderBootCompletePacketReceived()
{
	LOG_INFO("Bootloader sent BootComplete!");
	_fpga_state = FPGA_READY;
	FpgaRuntimeController::fpgaReady();
}


// ====================================================================
// PRIVATE FUNCTIONS
// ====================================================================

void FpgaBootController::masterSpiBootTick()
{
	if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_CGEN_LOCKED){
		if (digitalRead(PIN_CGEN_LOCKED)){
			LOG_INFO("MASTER_SPI,CGEN_LOCKED");

			digitalWrite(PIN_PROG_B, 0);
			delay(100);
			digitalWrite(PIN_PROG_B, 1);

			LOG_INFO("MASTER_SPI,WAIT_FOR_DONE");
			_fpga_state = FPGA_BRINGUP_WAITING_FOR_DONE;
		}
	} else if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_DONE) {

		if (digitalRead(PIN_DONE)){
			LOG_INFO("MASTER_SPI,DONE_DETECTED");

			delay(100);

			LOG_INFO("MASTER_SPI,SOFTRESET");
			digitalWrite(PIN_SOFTRESET, 1);

			_fpga_state = FPGA_BRINGUP_WAITING_FOR_PACKET;
		}
	}
}

void FpgaBootController::slaveSerialBootTick()
{
	if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_CGEN_LOCKED){
		if (digitalRead(PIN_CGEN_LOCKED)){
			LOG_INFO("SLAVE_SERIAL,CGEN_LOCKED");
			digitalWrite(PIN_PROG_B, 0);
			delay(100);
			digitalWrite(PIN_PROG_B, 1);
			LOG_INFO("SLAVE_SERIAL,WAIT_FOR_INITB");
			_fpga_state = FPGA_BRINGUP_WAITING_FOR_INITB;
		}
	} else if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_INITB) {

		if (digitalRead(PIN_INIT_B)){

			LOG_INFO("SLAVE_SERIAL,INITB");
			_fpga_state = FPGA_BRINGUP_TRANSFERRING_IMAGE;

			FlashScripts::transferBootImageToFPGA(&storedImageInfo);

			LOG_INFO("SLAVE_SERIAL,IMAGE_TRANSFERRED");

			fpga_boot_seconds = 0;
			_fpga_state = FPGA_BRINGUP_WAITING_FOR_DONE;
		}

	} else if (_fpga_state == FPGA_BRINGUP_WAITING_FOR_DONE) {
		if (digitalRead(PIN_DONE)){
			LOG_INFO("SLAVE_SERIAL,DONE_DETECTED");
			delay(100);
			LOG_INFO("SLAVE_SERIAL,SOFTRESET,Waiting for first packet...");
			digitalWrite(PIN_SOFTRESET, 1);
			_fpga_state = FPGA_BRINGUP_WAITING_FOR_PACKET;

		}
	}
}
