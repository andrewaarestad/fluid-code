#include "FlashOperations.h"
#include "FluidLogging.h"
#include "FlashInterface.h"

void FlashOperations::hasValidDownloadedImage(bool *result)
{
	uint8_t buffer[IMAGE_META_SIZE];

#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Reading download temp area ...");
#endif

	FlashInterface::waitForFlashReady();
	FlashInterface::readMemory(buffer, SECTOR_ADDRESS_DOWNLOADING_IMAGE, IMAGE_META_SIZE);

	// TODO: We should really check the MD5 here to ensure validity of downloaded image
	// Also we could read the final byte of the image to see if the full number of bytes are present

	if (buffer[0] == FLASH_IMAGE_MAGIC_NUMBER){
		*result = true;
	} else {
		*result = false;
	}
}
