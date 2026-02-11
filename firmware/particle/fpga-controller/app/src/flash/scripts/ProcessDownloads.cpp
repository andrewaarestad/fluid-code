#include "FlashScripts.h"
#include "FluidLogging.h"
#include "PhotonWatchdogs.h"
#include "FlashTypes.h"
#include "FlashInterface.h"
#include "FlashOperations.h"

static void processDownload(firmware_download_info_t *firmwareInfo, firmware_download_type_t downloadType)
{
	bool md5Matches;

	LOG_INFO("FlashScripts::processDownload");

	FlashInterface::connect();

	FlashOperations::writeDownloadMetadata(firmwareInfo, downloadType);
	FlashOperations::verifyDownloadMd5Hash(firmwareInfo, downloadType, &md5Matches);

	if (md5Matches){

		LOG_INFO("Download MD5 verified, transferring firmware from download area to primary area...");
		FlashOperations::transferDownloadToPrimaryArea(downloadType);


		stored_fpga_image_info_t firmwareInfo;

		if (downloadType == DOWNLOAD_TYPE_IMAGE) {
			FlashOperations::readPrimaryBootImage(&firmwareInfo);
			md5Matches = firmwareInfo.imageData.md5Valid;
		} else {
			FlashOperations::readPrimaryBootSrec(&firmwareInfo);
			md5Matches = firmwareInfo.srecData.md5Valid;
		}

		if (md5Matches){
			LOG_INFO("Successfully transferred.");

			FlashOperations::eraseDownloadRegion(downloadType);
		} else {
			LOG_INFO("Warning, failed to verify primary image region after transfer.");
		}
	} else {
		LOG_INFO("MD5 failed to match, delete the image from download area");
		FlashOperations::eraseDownloadRegion(downloadType);
	}

	FlashInterface::disconnect();
}

void FlashScripts::processDownloadedImage(firmware_download_info_t *firmwareInfo)
{
	processDownload(firmwareInfo, DOWNLOAD_TYPE_IMAGE);
}

void FlashScripts::processDownloadedSrec(firmware_download_info_t *firmwareInfo)
{
	processDownload(firmwareInfo, DOWNLOAD_TYPE_SREC);
}
