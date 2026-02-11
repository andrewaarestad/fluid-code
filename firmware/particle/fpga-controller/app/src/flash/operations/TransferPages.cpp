#include "FlashOperations.h"
#include "PhotonWatchdogs.h"
#include "FlashInterface.h"
#include "FluidLogging.h"

void FlashOperations::transferPage(uint32_t fromAddress, uint32_t toAddress)
{
	uint8_t page[FLASH_PAGE_SIZE];

	FlashInterface::readMemory(page, fromAddress, FLASH_PAGE_SIZE);
	FlashInterface::writeWithVerifyAndRetry(page, toAddress, FLASH_PAGE_SIZE, 5);
}

static void transferPages(uint32_t fromAddress, uint32_t toAddress, int numPages)
{
	unsigned long startTime = millis();

#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Transferring %i pages from %06x to %06x", numPages, fromAddress, toAddress);
#endif

	FlashInterface::waitForFlashReady();

	// Read each page in the download area and write it to the primary area
	for (int ii=0; ii<numPages; ii++){
		if (ii % 1000 == 0) {
#ifdef VERBOSE_FLASH_OPERATIONS
			LOG_INFO("Transferring page %i / %i", ii+1, numPages);
#endif
		}
		FlashOperations::transferPage(
				fromAddress + ii * FLASH_PAGE_SIZE,
				toAddress + ii * FLASH_PAGE_SIZE);

		PhotonWatchdogs::tickle();

	}

	unsigned long stopTime = millis();
	float elapsed = (float)(stopTime - startTime) / 1000.0;

	int size = numPages * FLASH_PAGE_SIZE;
	int throughput = size * 2;
	float bps = (float)throughput / elapsed;
	float kbps = bps / 1024;

#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Transferred %i bytes (%i pages) (%i throughput) from %06x to %06x in %.1f sec = %.2f KB/s", size, numPages, throughput, fromAddress, toAddress, elapsed, kbps);
#endif
}

void FlashOperations::transferDownloadToPrimaryArea(firmware_download_type_t downloadType)
{
	if (downloadType == DOWNLOAD_TYPE_IMAGE){

		FlashOperations::erasePrimaryImageRegion();

		transferPages(
				SECTOR_ADDRESS_DOWNLOADING_IMAGE,
				SECTOR_ADDRESS_PRIMARY_IMAGE,
				IMAGE_SIZE_PAGES);
	} else {

		FlashOperations::erasePrimarySrecRegion();

		transferPages(
				SECTOR_ADDRESS_DOWNLOADING_SREC,
				SECTOR_ADDRESS_PRIMARY_SREC,
				SREC_SIZE_PAGES);
	}
}
