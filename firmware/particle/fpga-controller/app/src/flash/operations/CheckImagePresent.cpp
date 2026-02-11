#include "FlashOperations.h"
#include "FluidLogging.h"
#include "FlashInterface.h"

int check_firmware_present(boot_data_t *bootData, uint32_t areaAddress, uint16_t metaSize, uint8_t magicNumber, uint32_t areaOffset)
{
	uint8_t memory[255];
	int error = 0;

#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Reading stored firmware: %06x + %i [%x] (%x)", areaAddress, metaSize, areaOffset, magicNumber);
#endif

	if (!FlashInterface::readMemory(memory, areaAddress, metaSize)){
		LOG_INFO("Error reading flash");
		error = 1;
	}

	if (memory[0] == magicNumber){
		bootData->magicNumberValid = true;
		memcpy(&bootData->numBytes, &memory[2], 4);
		memcpy(&bootData->downloadedAt, &memory[6], 4);
		memcpy(&bootData->version, &memory[10], 2);
		memcpy(&bootData->md5, &memory[12], 33);
		bootData->address = areaAddress + areaOffset;

		bool md5Match;
		FlashOperations::verifyRegionMd5Hash(bootData, &md5Match);

		if (md5Match) {
#ifdef VERBOSE_FLASH_OPERATIONS
			LOG_INFO("Found valid firmware data,version: %i", bootData->version);
#endif
			bootData->md5Valid = true;
		} else {
			LOG_ERROR("firmware in area %6x failed md5", areaAddress);
		}

	} else {
		LOG_ERROR("Failed to read expected magic number: %x != %x", memory[0], magicNumber);
	}

	return error;
}

int FlashOperations::readPrimaryBootImage(stored_fpga_image_info_t *info)
{
#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Getting stored primary image FW");
#endif
	return check_firmware_present(
			&info->imageData,
			SECTOR_ADDRESS_PRIMARY_IMAGE,
			IMAGE_META_SIZE,
			FLASH_IMAGE_MAGIC_NUMBER,
			IMAGE_AREA_OFFSET);
}


int FlashOperations::readGoldenBootImage(stored_fpga_image_info_t *info)
{
#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Getting stored golden image FW");
#endif
	return check_firmware_present(
			&info->imageData,
			SECTOR_ADDRESS_GOLDEN_IMAGE,
			IMAGE_META_SIZE,
			FLASH_IMAGE_MAGIC_NUMBER,
			IMAGE_AREA_OFFSET);
}

int FlashOperations::readPrimaryBootSrec(stored_fpga_image_info_t *info)
{
#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Getting stored primary srec FW");
#endif
	return check_firmware_present(
			&info->srecData,
			SECTOR_ADDRESS_PRIMARY_SREC,
			SREC_META_SIZE,
			FLASH_SREC_MAGIC_NUMBER,
			SREC_AREA_OFFSET);
}

int FlashOperations::readGoldenBootSrec(stored_fpga_image_info_t *info)
{
#ifdef VERBOSE_FLASH_OPERATIONS
	LOG_INFO("Getting stored golden srec FW");
#endif
	return check_firmware_present(
			&info->srecData,
			SECTOR_ADDRESS_GOLDEN_SREC,
			SREC_META_SIZE,
			FLASH_SREC_MAGIC_NUMBER,
			SREC_AREA_OFFSET);
}
