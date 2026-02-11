#include "FlashTest.h"

#include "application.h"
#include "fluid_board.h"

#include "FlashInterface.h"
#include "FluidLogging.h"
#include "FlashScripts.h"
#include "FlashOperations.h"

//void flash_test_tick_1hz();



static bool hasRunTest = false;
FirmwareDownloader myFirmwareDownloader;

//Timer test_timer_1hz(1000, flash_test_tick_1hz, false);

void FlashTest::setup()
{
	pinMode(PIN_BOOT_MODE_JUMPER,INPUT);
	pinMode(PIN_FLASH_SPI_SS,OUTPUT);
	digitalWrite(PIN_FLASH_SPI_SS,HIGH);
	pinMode(PIN_CGEN_RESET, OUTPUT);
	pinMode(PIN_CGEN_LOCKED, INPUT);
	pinMode(PIN_PROG_B, OUTPUT);
	pinMode(PIN_INIT_B, INPUT);
	pinMode(PIN_DONE, INPUT);
	pinMode(PIN_SOFTRESET, OUTPUT);
	pinMode(PIN_SOFT_SETUP, INPUT_PULLUP);
	pinMode(PIN_FPGA_MISC_A, INPUT);
	pinMode(PIN_FPGA_BOOT_MODE, OUTPUT);
	digitalWrite(PIN_FPGA_BOOT_MODE, LOW);


	FluidLogging::instrumentStartupInfo();

//	FlashInterface::connect();
}

void simpleTest()
{


	LOG_INFO("Connecting flash");
	FlashInterface::connect();


	LOG_INFO("Waiting for flash ready");
	FlashInterface::waitForFlashReady();
	LOG_INFO("Flash ready.");


	boolean initialized;
	uint32_t formatVersion;
	FlashOperations::ensureFlashInitialized(&initialized, &formatVersion);


	LOG_INFO("Disconnecting flash");
	FlashInterface::disconnect();




	LOG_INFO("Starting script 1");
	stored_fpga_image_info_t info;
	FlashScripts::getStoredFirmwareImage(&info);
	LOG_INFO("Finished script 1");

}

void FlashTest::loop()
{
	if (!hasRunTest) {
		hasRunTest = true;

		FlashScripts::erasePrimaryImageRegion();
		FlashScripts::erasePrimarySrecRegion();

		myFirmwareDownloader.checkForNewImage();


	}

	if (myFirmwareDownloader.currentState() != DOWNLOAD_STATE_NONE) {

		myFirmwareDownloader.tick_loop();

	}
}

//void flash_test_tick_1hz()
//{
//
//	myFirmwareDownloader.tick_1hz();
//
//
//
//
//}
