
#ifndef APP_INC_FLASHOPERATIONS_H_
#define APP_INC_FLASHOPERATIONS_H_

#include "application.h"
#include "FlashTypes.h"

#define VERBOSE_FLASH_OPERATIONS

class FlashOperations {

public:

	static void eraseRegion(uint32_t regionAddress, int numSectors);
	static void eraseDownloadRegion(firmware_download_type_t downloadType);
	static void erasePrimaryImageRegion();
	static void erasePrimarySrecRegion();

	static void writeDownloadMetadata(firmware_download_info_t *firmwareInfo, firmware_download_type_t downloadType);

	static void hasValidDownloadedImage(bool *result);

	static void transferPage(uint32_t fromAddress, uint32_t toAddress);
	static void transferDownloadToPrimaryArea(firmware_download_type_t downloadType);

	static void test();

	static void verifyRegionMd5Hash(boot_data_t *downloadInfo, bool *result);
	static void verifyDownloadMd5Hash(firmware_download_info_t *downloadInfo, firmware_download_type_t downloadType, bool *result);

	static void ensureFlashInitialized(boolean *initialized, uint32_t *format_version);

	static int readPrimaryBootImage(stored_fpga_image_info_t *info);
	static int readGoldenBootImage(stored_fpga_image_info_t *info);
	static int readPrimaryBootSrec(stored_fpga_image_info_t *info);
	static int readGoldenBootSrec(stored_fpga_image_info_t *info);

};




#endif
