#include "FlashOperations.h"
#include "FluidLogging.h"
#include "FlashInterface.h"

int read_magic_number(uint32_t *magic_number)
{
	uint8_t memory[5];

	if (!FlashInterface::readMemory(memory, 0, 5)){
		LOG_INFO("Error reading flash");
		return 1;
	}

	*magic_number = *(uint32_t *)memory;
	return 0;
}


int read_storage_format_version(uint32_t *format_version)
{
	uint8_t memory[255];

	// Once flash is known to be initialized, read storage format version
	if (!FlashInterface::readMemory(memory, 0, 5)){
		LOG_INFO("Error reading flash");
		return 1;
	}

	uint32_t magicNumber = *(uint32_t *)memory;
	*format_version = memory[4];

	if (magicNumber != FLASH_INIT_MAGIC_NUMBER){
		LOG_INFO("Magic number not recognized, flash init failed: %i != %i, %x != %x", magicNumber, FLASH_INIT_MAGIC_NUMBER, magicNumber, FLASH_INIT_MAGIC_NUMBER);
		return 1;
	} else {
#ifdef VERBOSE_FLASH_OPERATIONS
		LOG_INFO("Magic number recognized.");
#endif
	}

	if (*format_version != 1){
		LOG_INFO("Error, unrecognized storage format: %i", *format_version);
		return 1;
	}
	return 0;
}

void FlashOperations::ensureFlashInitialized(boolean *initialized, uint32_t *format_version)
{
	uint32_t magic_number;

	*initialized = false;

	if (read_magic_number(&magic_number) != 0) {
		LOG_INFO("failed to read magic number");
	} else {
		if (magic_number != FLASH_INIT_MAGIC_NUMBER){
			LOG_INFO("Magic number not recognized (%x), re-initializing flash...", magic_number);
			FlashInterface::initializeMemory();
		} else {

#ifdef VERBOSE_FLASH_OPERATIONS
			LOG_INFO("Magic number recognized, no need to re-initialize flash.");
#endif
		}

		if (read_storage_format_version(format_version) != 0) {
			LOG_INFO("Failed to read format version");
		} else {
#ifdef VERBOSE_FLASH_OPERATIONS
			LOG_INFO("Flash Initialized.");
#endif
			*initialized = true;
		}
	}
}
