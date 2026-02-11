/*
 * FlashInterface.h
 *
 *  Created on: Aug 31, 2018
 *      Author: andrew
 */

#ifndef APP_INC_FLASHINTERFACE_H_
#define APP_INC_FLASHINTERFACE_H_

#include "application.h"

#include "FirmwareDownloader.h"


typedef struct {
	uint32_t address;
	uint16_t length;
	int bytesTransferred;
} flash_transfer_t;

//void log(const char* format, ...);


typedef struct {
	uint8_t a0;
	uint8_t a1;
	uint8_t a2;
} address_bytes_t;


#define VERBOSE_FLASH_INTERFACE
#define FLASH_MAX_ADDRESS 0xFFFFFF

#define FLASH_IMAGE_MAGIC_NUMBER 0x8B

#define FLASH_COMMAND_READ_ADDRESS 0x03
#define FLASH_COMMAND_READ_STATUS_REGISTER 0x05
#define FLASH_COMMAND_READ_FLAG_STATUS_REGISTER 0x70
#define FLASH_COMMAND_WRITE_ENABLE 0x06
#define FLASH_COMMAND_ERASE_SUBSECTOR 0x20
#define FLASH_COMMAND_ERASE_SECTOR 0xD8
#define FLASH_COMMAND_PROGRAM_PAGE 0x02

#define FLASH_OPERATION_TIMEOUT_MS 1000
#define SPI_FLASH_MHZ 32

#define FLASH_SPI_VERBOSE



class FlashInterface {
public:

	static void connect();
	static void disconnect();

	static bool readMemory(uint8_t *buffer, uint32_t address, uint16_t length);
	static bool readMemoryVerbose(uint8_t *buffer, uint32_t address, uint16_t length);
	static void waitForFlashReady();
	static void waitForWriteComplete();
	static void initializeMemory();
	static bool writeMemory(uint8_t *buffer, uint32_t address, uint16_t length);
	static bool writeMemoryVerbose(uint8_t *buffer, uint32_t address, uint16_t length);
	static bool writeWithVerify(uint8_t *buffer, uint32_t address, uint16_t length);
	static bool writeWithVerifyAndRetry(uint8_t *buffer, uint32_t address, uint16_t length, int numRetries);
	static void eraseSectorAtAddress(int address);
};



#endif /* APP_INC_FLASHINTERFACE_H_ */
