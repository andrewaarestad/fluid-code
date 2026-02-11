
#include "FlashOperations.h"
#include "FluidLogging.h"
#include "FlashInterface.h"

static void writeMetadata(uint8_t magicNumber, uint32_t address, uint16_t length, uint32_t numBytes, uint16_t imageVersion, const char *md5)
{
	uint8_t buffer[IMAGE_META_SIZE];

	uint32_t currentTime = Time.now();

	// 1: Fill in image metadata (size, version, md5, etc) into image area
	// we shouldn't need to erase the page since the download should have left the first page in the area untouched

	buffer[0] = magicNumber;
	buffer[1] = 1;
	memcpy(&buffer[2], &numBytes, 4);
	memcpy(&buffer[6], &currentTime, 4);
	memcpy(&buffer[10], &imageVersion, 2);
	memcpy(&buffer[12], md5, 33);

#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Writing download metadata to flash address 0x%x, server md5 is: %s", address, md5);
#endif

	FlashInterface::waitForFlashReady();
	FlashInterface::writeMemory(buffer, address, length);

	// 1.5: Verify write

	FlashInterface::readMemory(buffer, address, length);

	if (buffer[0] == magicNumber){
#ifdef VERBOSE_FLASH_OPERATIONS
		LOG_INFO("Successfully wrote to download meta address %6x.", address);
		LOG_INFO("Download meta: %x %x %x %x %x %x %x %x %x %x", buffer[0], buffer[1], buffer[2], buffer[3], buffer[4], buffer[5], buffer[6], buffer[7], buffer[8], buffer[9]);
#endif

	} else {
		LOG_INFO("Warning, download meta write failed: %x %x %x %x %x %x %x %x %x %x", buffer[0], buffer[1], buffer[2], buffer[3], buffer[4], buffer[5], buffer[6], buffer[7], buffer[8], buffer[9]);
	}
}

void FlashOperations::writeDownloadMetadata(firmware_download_info_t *firmwareInfo, firmware_download_type_t downloadType)
{
	if (downloadType == DOWNLOAD_TYPE_IMAGE) {
		writeMetadata(
				FLASH_IMAGE_MAGIC_NUMBER,
				SECTOR_ADDRESS_DOWNLOADING_IMAGE,
				IMAGE_META_SIZE,
				firmwareInfo->imageSizeBytes,
				firmwareInfo->imageVersion,
				firmwareInfo->imageMd5String);
	} else {
		writeMetadata(
				FLASH_SREC_MAGIC_NUMBER,
				SECTOR_ADDRESS_DOWNLOADING_SREC,
				SREC_META_SIZE,
				firmwareInfo->srecSizeBytes,
				firmwareInfo->srecVersion,
				firmwareInfo->srecMd5String);
	}
}
