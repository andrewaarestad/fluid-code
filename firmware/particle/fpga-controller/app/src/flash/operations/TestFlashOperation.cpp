#include "FlashOperations.h"
#include "FluidLogging.h"
#include "FlashInterface.h"

void FlashOperations::test()
{
	uint8_t memory[255];
	uint8_t dummyData[255];

	for (int ii=0; ii<255; ii++){
		dummyData[ii] = 0xAB;
	}
	LOG_INFO("FLASH,Testing delay");
	delay(100);
	LOG_INFO("FLASH,Reading address zero");
	FlashInterface::readMemory(memory, 0, 255);
	LOG_INFO("FLASH,Erasing first sector");
	FlashInterface::eraseSectorAtAddress(0);
	LOG_INFO("FLASH,Waiting for erase...");
	FlashInterface::waitForFlashReady();
	LOG_INFO("FLASH,Writing dummy data to address zero");
	delay(10);
	FlashInterface::writeMemoryVerbose(dummyData, 0, 10);
	LOG_INFO("FLASH,Waiting for write complete...");
	FlashInterface::waitForFlashReady();
	LOG_INFO("FLASH,Reading address zero");
	FlashInterface::readMemory(memory, 0, 255);
}
