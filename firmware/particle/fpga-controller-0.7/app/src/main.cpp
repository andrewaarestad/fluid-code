#include "application.h"

#include "FpgaBootController.h"
#include "DataUploader.h"
#include "FluidApi.h"
#include "fluid_config.h"
#include "fluid_board.h"
#include "LedController.h"
#include "DataBuffer.h"
#include "TcpStreamer.h"
#include "Scheduler.h"
#include "SoftApController.h"
#include "FluidLogging.h"
#include "PhotonWatchdogs.h"
#include "FpgaRuntimeController.h"
#include "ParticleFunctions.h"
#include "FluidLogging.h"
#include "FpgaSerialInterface.h"
#include "FirmwareDownloader.h"
#include "FlashInterface.h"
#include "FpgaSrecController.h"
#include "FlashTest.h"

// Enabling FLASH_TEST_MODE will do a test of the flash rather than the primary firmware load
//#define FLASH_TEST_MODE
#ifdef FLASH_TEST_MODE
#warning WARNING: FLASH_TEST_MODE enabled, firmware will not run as usual
#endif

// ******************************************************
//  FUNCTION PROTOTYPES
// ******************************************************

void tick_1hz(void);


// ******************************************************
//  CONFIGURATION MACROS
// ******************************************************

SYSTEM_THREAD(ENABLED);
SYSTEM_MODE(AUTOMATIC);
//SYSTEM_MODE(MANUAL);

// Enable this SerialLogHandler to enable system logging
SerialLogHandler logHandler(LOG_LEVEL_ALL);

// Register Particle Product ID so cloud knows which firmware to distribute to devices.
PRODUCT_ID(PARTICLE_PRODUCT_ID)

// Register version with Particle
PRODUCT_VERSION(FW_VERSION)


STARTUP(Serial.begin(230400));
STARTUP(WiFi.setListenTimeout(300));
STARTUP(System.enableFeature(FEATURE_RESET_INFO));

// ******************************************************
//  GLOBAL VARIABLES
// ******************************************************

Timer timer_1hz(1000, tick_1hz, false);
SoftApController softApController;
FirmwareDownloader firmwareDownloader;





// ******************************************************
//  INTERRUPTS
// ******************************************************


void pinSoftSetupChangeInterrupt()
{
	if (digitalRead(PIN_SOFT_SETUP)){
		softApController.setupButtonReleasedISR();
	} else {
		softApController.setupButtonPressedISR();
	}
}


// ******************************************************
//  SETUP
// ******************************************************


void setup() {

#ifdef FLASH_TEST_MODE

	FlashTest::setup();

#else

	LedController::startControl();
	LedController::setColor(DebugCodeWhite);

	ParticleFunctions::setup();

	System.set(SYSTEM_CONFIG_SOFTAP_PREFIX, "FLUID");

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

	Serial1.begin(230400);

	FluidLogging::instrumentStartupInfo();
	if (System.resetReason() == RESET_REASON_PANIC) {
		   LOG_ERROR("Restarting after a crash: %i", System.resetReasonData());
	   }

	attachInterrupt(PIN_SOFT_SETUP, pinSoftSetupChangeInterrupt, CHANGE);
	DataBuffer::init();
	FpgaSerialInterface::init();
	FlashInterface::connect();
	FpgaBootController::init();
	timer_1hz.start();
	PhotonWatchdogs::start();
	LedController::stopControl();

	firmwareDownloader.checkForNewImage();

#endif

}


// ******************************************************
//  MAIN LOOP
// ******************************************************

void loop()
{

#ifdef FLASH_TEST_MODE

	FlashTest::loop();


#else

	PhotonWatchdogs::tickle();



	if (firmwareDownloader.downloadDidStart()) {
		firmwareDownloader.clearDownloadDidStartFlag();

		FpgaBootController::assertSoftReset();
	}

	if (firmwareDownloader.downloadDidEnd()) {
		firmwareDownloader.clearDownloadDidEndFlag();

		FpgaBootController::clearSoftReset();
	}

	if (firmwareDownloader.currentState() != DOWNLOAD_STATE_NONE) {

		firmwareDownloader.tick_loop();

	} else {

		if (FpgaBootController::get_state() == FPGA_UNINITIALIZED) {

			FpgaBootController::boot();
		}

		if (Particle.connected()){
			ParticleFunctions::ensureIpFunctionRegistered();
		}

		if (FpgaBootController::get_state() != FPGA_READY) {
			FpgaBootController::tick_loop();
		} else {
			TcpStreamer::ensureInit();
			DataUploader::tick_loop();
			TcpStreamer::tick_loop();
			FluidApi::tick_loop();
		}

		FpgaSerialInterface::tick_loop();



		// Echo characters received over debug serial port
		while (Serial.available()){
			int inByte = Serial.read();
			Serial.write(inByte);
		}

	}

#endif


}



void tick_1hz()
{
	if (firmwareDownloader.currentState() == DOWNLOAD_STATE_NONE) {
		if (!WiFi.listening()){
			Scheduler::tick_1hz(FpgaBootController::get_state());
			FpgaBootController::tick_1hz();
		} else {
			FluidLogging::freeMem();
		}
	} else {
//		FluidLogging::freeMemExtra("Download In Progress");

	}

			firmwareDownloader.tick_1hz();

//	if (FpgaBootController::get_state() == FPGA_READY) {

//		firmwareDownloader.tick_1hz();
//	}


	if (FpgaBootController::get_state() == FPGA_BRINGUP_TRANSFERRING_SREC) {
		FpgaSrecController::tick_1hz();
	}



}


