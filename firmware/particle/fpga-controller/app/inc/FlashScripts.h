
#ifndef APP_INC_FLASHSCRIPTS_H_
#define APP_INC_FLASHSCRIPTS_H_

#include "FlashTypes.h"
#include <stdint.h>

#define VERBOSE_FLASH_SCRIPTS

class FlashScripts {

public:

	static void eraseImageDownloadRegion();
	static void eraseSrecDownloadRegion();
	static void erasePrimaryImageRegion();
	static void erasePrimarySrecRegion();

	static void processDownloadedImage(firmware_download_info_t *firmwareInfo);
	static void processDownloadedSrec(firmware_download_info_t *firmwareInfo);
	static void getStoredFirmwareImage(stored_fpga_image_info_t *info);

	static void transferBootImageToFPGA(stored_fpga_image_info_t *firmwareImage);

	static void loadSrecPacketBlock(uint32_t address, int num_bytes, uint8_t *buffer);


	static void storeDownloadedSrecChunk(uint8_t *bytes, int length, int offset);
	static void storeDownloadedImageChunk(uint8_t *bytes, int length, int offset);

};



#endif /* APP_INC_FLASHSCRIPTS_H_ */
