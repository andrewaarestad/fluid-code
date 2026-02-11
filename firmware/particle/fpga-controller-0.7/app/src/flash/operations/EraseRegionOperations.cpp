#include "FlashOperations.h"
#include "FluidLogging.h"
#include "PhotonWatchdogs.h"
#include "FlashInterface.h"

void FlashOperations::eraseRegion(uint32_t regionAddress, int numSectors)
{

#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("erasing region: %06x - %i sectors", regionAddress, numSectors);
#endif

	// 1: Erase all sectors in download area
	for (int ii=0; ii<numSectors; ii++){
		FlashInterface::waitForFlashReady();

#ifdef VERBOSE_FLASH_OPERATIONS
		LOG_INFO("Erasing %i/%i,%06x", ii+1, numSectors, regionAddress + ii * FLASH_SECTOR_SIZE);
#endif

		FlashInterface::eraseSectorAtAddress(regionAddress + ii * FLASH_SECTOR_SIZE);

		// this takes a while, so tickle the watch dogs
		PhotonWatchdogs::tickle();
	}

#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("erased region.");
#endif
}



void FlashOperations::eraseDownloadRegion(firmware_download_type_t downloadType)
{
	if (downloadType == DOWNLOAD_TYPE_IMAGE) {
#ifdef VERBOSE_FLASH_OPERATIONS
		LOG_INFO("Erasing image download area..");
#endif
		FlashOperations::eraseRegion(SECTOR_ADDRESS_DOWNLOADING_IMAGE, IMAGE_SIZE_SECTORS);
	} else {
#ifdef VERBOSE_FLASH_OPERATIONS
		LOG_INFO("Erasing srec download area..");
#endif
		FlashOperations::eraseRegion(SECTOR_ADDRESS_DOWNLOADING_SREC, SREC_SIZE_SECTORS);
	}
}

void FlashOperations::erasePrimaryImageRegion()
{
#ifdef VERBOSE_FLASH_OPERATIONS
		LOG_INFO("Erasing primary image area..");
#endif
	FlashOperations::eraseRegion(SECTOR_ADDRESS_PRIMARY_IMAGE, IMAGE_SIZE_SECTORS);
}

void FlashOperations::erasePrimarySrecRegion()
{
#ifdef VERBOSE_FLASH_OPERATIONS
		LOG_INFO("Erasing primary srec area..");
#endif
	FlashOperations::eraseRegion(SECTOR_ADDRESS_PRIMARY_SREC, SREC_SIZE_SECTORS);
}
