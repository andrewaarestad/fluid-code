#include "FlashScripts.h"
#include "FluidLogging.h"
#include "FpgaSpiInterface.h"
#include "FlashInterface.h"
#include "FlashOperations.h"
#include "PhotonWatchdogs.h"

#define FLASH_BOOT_TRANSFER_BLOCK_SIZE 256

void FlashScripts::transferBootImageToFPGA(stored_fpga_image_info_t *firmwareImage)
{
	uint32_t bytesWritten = 0;
	uint8_t buffer[FLASH_BOOT_TRANSFER_BLOCK_SIZE];
	int currentBlockSize;
	int ii;

	int throttle = 0;

	FpgaSpiInterface::connectBootSpi();
	FlashInterface::connect();

	unsigned long startTime = millis();

	LOG_INFO("Starting Slave Serial transfer");

	while (bytesWritten < firmwareImage->imageData.numBytes) {

		PhotonWatchdogs::tickle();

		currentBlockSize = firmwareImage->imageData.numBytes - bytesWritten;
		if (currentBlockSize > FLASH_BOOT_TRANSFER_BLOCK_SIZE){
			currentBlockSize = FLASH_BOOT_TRANSFER_BLOCK_SIZE;
		}

		FlashInterface::readMemory(buffer, firmwareImage->imageData.address + bytesWritten, currentBlockSize);

		for (ii=0; ii<currentBlockSize; ii++){
			FpgaSpiInterface::transferBootByte(buffer[ii]);
		}

		bytesWritten += currentBlockSize;

		if (throttle++ == 1000) {
			throttle = 0;
			LOG_INFO("Transferred %i / %i bytes to FPGA: %.02f%%", bytesWritten, firmwareImage->imageData.numBytes, ((float)bytesWritten * 100 / firmwareImage->imageData.numBytes));
		}

	}

	FpgaSpiInterface::disconnectBootSpi();
	FlashInterface::disconnect();


	unsigned long stopTime = millis();
	float elapsed = (float)(stopTime - startTime) / 1000.0;

	float bps = (float)firmwareImage->imageData.numBytes / elapsed;
	float kbps = bps / 1024;

	LOG_INFO("Transferred %i FPGA configuration bytes in %s sec = %s KB/s",
			firmwareImage->imageData.numBytes,
			String(elapsed,2).c_str(),
			String(kbps,2).c_str());

//	spi_end();

}
