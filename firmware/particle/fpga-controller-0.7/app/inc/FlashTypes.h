/*
 * FlashTypes.h
 *
 *  Created on: Oct 26, 2018
 *      Author: andrew
 */

#include <stdint.h>

// Flash Meta layout:
//* 0: Image Magic Number (0x8B)
//* 1: Boot Image Layout Version (1) (uint8_t)
//* 2-5: Image Size (bytes) (uint32_t)
//* 6-9: Image Download Time (uint32_t unix seconds)
//* 10-11: Image Version (uint16_t)
//* 12-27: Image MD5 checksum
//* 28+: Image Bytes


#ifndef APP_INC_FLASHTYPES_H_
#define APP_INC_FLASHTYPES_H_

#define FLASH_INIT_MAGIC_NUMBER 0xBEAD1234
#define FLASH_PAGE_SIZE 256
#define FLASH_SUBSECTOR_SIZE (FLASH_PAGE_SIZE * 16)
#define FLASH_SECTOR_SIZE (FLASH_SUBSECTOR_SIZE * 16)
#define FLASH_MAX_ADDRESS 0xFFFFFF





#define IMAGE_SIZE_SECTORS 60
#define IMAGE_SIZE_SUBSECTORS (IMAGE_SIZE_SECTORS * 16)
#define IMAGE_SIZE_PAGES (IMAGE_SIZE_SUBSECTORS * 16)
#define IMAGE_AREA_TOTAL_SIZE 	(IMAGE_SIZE_PAGES * FLASH_PAGE_SIZE) 	// 0x3C0000 = 3932160 bytes

#define SREC_SIZE_SECTORS 24
#define SREC_SIZE_SUBSECTORS (SREC_SIZE_SECTORS * 16)
#define SREC_SIZE_PAGES (SREC_SIZE_SUBSECTORS * 16)
#define SREC_AREA_TOTAL_SIZE 	(SREC_SIZE_PAGES * FLASH_PAGE_SIZE) 	// 0x180000 = 1572864 bytes

#define SECTOR_ADDRESS_METADATA 0x0
#define SECTOR_ADDRESS_GOLDEN_IMAGE 0x10000
#define SECTOR_ADDRESS_PRIMARY_IMAGE (SECTOR_ADDRESS_GOLDEN_IMAGE + IMAGE_AREA_TOTAL_SIZE) 			// 0x3d0000
#define SECTOR_ADDRESS_DOWNLOADING_IMAGE (SECTOR_ADDRESS_PRIMARY_IMAGE + IMAGE_AREA_TOTAL_SIZE)  	// 0x790000
#define SECTOR_ADDRESS_GOLDEN_SREC (SECTOR_ADDRESS_DOWNLOADING_IMAGE + IMAGE_AREA_TOTAL_SIZE) 		// 0xb50000
#define SECTOR_ADDRESS_PRIMARY_SREC (SECTOR_ADDRESS_GOLDEN_SREC + SREC_AREA_TOTAL_SIZE)     		// 0xCD0000
#define SECTOR_ADDRESS_DOWNLOADING_SREC (SECTOR_ADDRESS_PRIMARY_SREC + SREC_AREA_TOTAL_SIZE)		// 0xE50000
#define SECTOR_ADDRESS_UNUSED_REMAINDER (SECTOR_ADDRESS_DOWNLOADING_SREC + SREC_AREA_TOTAL_SIZE)	// 0xFD0000

#define FLASH_IMAGE_MAGIC_NUMBER 0x8B
#define IMAGE_META_SIZE 45
#define IMAGE_AREA_OFFSET 4096

#define FLASH_SREC_MAGIC_NUMBER 0x8C
#define SREC_META_SIZE 45
#define SREC_AREA_OFFSET 4096


//typedef enum {
//	FLASH_AREA_PRIMARY_IMAGE,
//	FLASH_AREA_PRIMARY_SREC,
//	FLASH_AREA_DOWNLOAD_IMAGE,
//	FLASH_AREA_DOWNLOAD_SREC,
//	FLASH_AREA_GOLDEN_IMAGE,
//	FLASH_AREA_GOLDEN_SREC
//} flash_area_enum_t;

typedef enum {
	DOWNLOAD_TYPE_IMAGE,
	DOWNLOAD_TYPE_SREC
} firmware_download_type_t;

typedef struct {
	bool magicNumberValid;
	bool md5Valid;
	uint16_t version;
	uint32_t numBytes;
	uint32_t address;
	uint32_t downloadedAt;
	char md5[33];
} boot_data_t;

typedef struct {
	boot_data_t imageData;
	boot_data_t srecData;
} stored_fpga_image_info_t;

typedef struct {
	char imageHostname[80];
	char imagePath[256];
	char imageMd5String[33];
	uint32_t imageSizeBytes;
	uint16_t imageVersion;
	char srecHostname[80];
	char srecPath[256];
	char srecMd5String[33];
	uint32_t srecSizeBytes;
	uint16_t srecVersion;
	bool valid;
} firmware_download_info_t;



#endif /* APP_INC_FLASHTYPES_H_ */
