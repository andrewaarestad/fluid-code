#include "FlashScripts.h"
#include "FluidLogging.h"
#include "FlashOperations.h"
#include "FlashInterface.h"


void FlashScripts::getStoredFirmwareImage(stored_fpga_image_info_t *info)
{
	bool initialized;
	uint32_t format_version;

//	LOG_INFO("FlashScripts::getStoredFirmwareImage()");

	info->imageData.magicNumberValid = false;
	info->srecData.magicNumberValid = false;
	info->imageData.md5Valid = false;
	info->srecData.md5Valid = false;

	FlashInterface::connect();

	FlashOperations::ensureFlashInitialized(&initialized, &format_version);


	if (initialized) {

			LOG_INFO("checking primary image present");
		if (FlashOperations::readPrimaryBootImage(info) != 0) {
			LOG_INFO("Failed to read primary image");

			FlashInterface::disconnect();
			return;
		}

		if (!info->imageData.md5Valid) {
			LOG_INFO("primary image failed md5, checking golden image present");
			if (FlashOperations::readGoldenBootImage(info) != 0) {
				LOG_INFO("Failed to read golden image");
				FlashInterface::disconnect();
				return;
			}
		}

		LOG_INFO("checking primary srec present");
		if (FlashOperations::readPrimaryBootSrec(info) != 0) {
			LOG_INFO("Failed to read primary srec");
			FlashInterface::disconnect();
			return;
		}

		if (!info->srecData.md5Valid) {
			LOG_INFO("primary srec failed md5, checking golden srec present");
			if (FlashOperations::readGoldenBootSrec(info) != 0) {
				LOG_INFO("Failed to read golden srec");
				FlashInterface::disconnect();
				return;
			}
		}
	}


	FlashInterface::disconnect();

	LOG_INFO("image valid: %i, srec valid: %i, image version: %i, srec version: %i", info->imageData.md5Valid, info->srecData.md5Valid, info->imageData.version, info->srecData.version);


}

