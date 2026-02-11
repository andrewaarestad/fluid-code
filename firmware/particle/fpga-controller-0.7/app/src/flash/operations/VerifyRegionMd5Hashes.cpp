#include "md5.h"
#include "FlashOperations.h"
#include "FluidLogging.h"
#include "FlashInterface.h"

#include "PhotonWatchdogs.h"

void getMd5String(byte *md5Bytes, char *md5String)
{

	for (int ii=0; ii<16; ii++){
		sprintf(&md5String[ii * 2], "%02x", md5Bytes[ii]);
	}

	md5String[32] = 0;
}

void md5test()
{

	byte buffer[4];

//	for (int ii=0; ii<20; ii++){
//		buffer[ii] = 33;
//	}

	buffer[0] = 0x61;
	buffer[1] = 0x73;
	buffer[2] = 0x64;
	buffer[3] = 0x66;

	MD5_CTX ctx;
//	mbedtls_md5_context ctx;

//	mbedtls_md5_init(&ctx);
	MD5Init(&ctx);

//	mbedtls_md5_update(&ctx, buffer, 4);

	MD5Update(&ctx, buffer, 4);



	byte md5bytes[16];

//	mbedtls_md5_finish(&ctx, md5bytes);
	MD5Final(md5bytes, &ctx);



	char md5[33];

	getMd5String(md5bytes, md5);

	LOG_INFO("MD5 input: %x %x %x %x", buffer[0], buffer[1], buffer[2], buffer[3]);
	LOG_INFO("Test md5: %s (%i bytes)", md5, ctx.i[0]);

//	for (int ii=0; ii<16; ii++){
//		Serial.printf("%x ", md5[ii]);
//	}
//	Serial.println("");


}


static void checkArea(uint32_t startAddress, uint32_t numBytes, char *expectedMd5, bool *result)
{
	uint32_t bytesProcessed = 0;
	int currentBlockSize;
	uint8_t page[FLASH_PAGE_SIZE];

	MD5_CTX ctx;

	MD5Init(&ctx);

#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Checking MD5: %06x, %i, expecting: %s", startAddress, numBytes, expectedMd5);
#endif

	while(bytesProcessed < numBytes){

		PhotonWatchdogs::tickle();


		currentBlockSize = numBytes - bytesProcessed;
		if (currentBlockSize > FLASH_PAGE_SIZE){
			currentBlockSize = FLASH_PAGE_SIZE;
		}

		FlashInterface::readMemory(page, startAddress + bytesProcessed, currentBlockSize);

		MD5Update(&ctx, page, currentBlockSize);

		bytesProcessed += currentBlockSize;

	}

	byte md5bytes[16];
	char md5String[33];
	MD5Final(md5bytes, &ctx);
	getMd5String(md5bytes, md5String);

	bool matches = strcmp(md5String, expectedMd5) == 0;

	if (matches){
		LOG_INFO("MD5 matches expected value: - %s", md5String);
	} else {
		LOG_INFO("Region %6x MD5 does not match expected value: %s != %s", startAddress, md5String, expectedMd5);

		LOG_INFO("Expected md5 was: %s (size=%i)", expectedMd5, numBytes);
		LOG_INFO("Computed md5: %s (%i bytes) (bytesProcessed = %i)", md5String, ctx.i[0], bytesProcessed);
	}

	*result = matches;
}



void FlashOperations::verifyRegionMd5Hash(boot_data_t *bootData, bool *result)
{
	LOG_INFO("Verifying region md5: %6x", bootData->address);
	checkArea(bootData->address,
			bootData->numBytes,
			bootData->md5,
			result);
}

void FlashOperations::verifyDownloadMd5Hash(firmware_download_info_t *downloadInfo, firmware_download_type_t downloadType, bool *result)
{
	if (downloadType == DOWNLOAD_TYPE_IMAGE) {
		LOG_INFO("Verifying image download md5");
		checkArea(SECTOR_ADDRESS_DOWNLOADING_IMAGE + IMAGE_AREA_OFFSET,
				downloadInfo->imageSizeBytes,
				downloadInfo->imageMd5String,
				result);
	} else {
		LOG_INFO("Verifying srec download md5");
		checkArea(
				SECTOR_ADDRESS_DOWNLOADING_SREC + SREC_AREA_OFFSET,
				downloadInfo->srecSizeBytes,
				downloadInfo->srecMd5String,
				result);
	}
}







