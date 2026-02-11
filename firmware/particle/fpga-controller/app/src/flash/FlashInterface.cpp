/*
 * FlashInterface.cpp
 *
 * Notes from data sheet:
 *
 * Each page of memory can be individually programmed. Bits are programmed from one through zero.
 * The device is subsector, sector, or bulk-erasable, but not page-erasable. Bits are erased from
 * zero through one. The memory is configured as 16,777,216 bytes (8 bits each); 256 sectors
 * (64KB each); 4096 subsectors (4KB each); and 65,536 pages (256 bytes each); and 64 OTP bytes
 * are located outside the main memory array.
 *
 *   COMMANDS
	// read status register: 0x05
	// write status register: 0x01
	// write enable: 0x06
	// erase sector: 0xD8
	// page program: 0x02
	 *
	 *
	 * Memory Map
	 * all multi-byte params stored big-endian
	 *
	 *
	 * GLOBAL METADATA AREA
	 *
	 * 0x0: First Sector (64K) - Global Metadata: used for storing metadata only
	 *
	 * IMAGE AREAS
	 *
	 * 0x10000: Golden Image [Fallback] (60 sectors, 3.75 MB)
	 *
	 * 0x3D0000: Primary Image (60 sectors, 3.75 MB)
	 *
	 * 0x790000: Downloading Image (60 sectors, 3.75 MB)
	 *
	 * SREC AREAS
	 *
	 * 0xB50000: Golden Srec [Fallback] (1 sector)
	 *
	 * 0xB60000: Primary Srec (1 sector)
	 *
	 * 0xB70000: Downloading Srec (1 sector)
	 *
	 *
	 *
	 *
	 * Global Metadata Memory Map:
	 *
	 * 0-3: FLUID Magic Number (0xBEAD1234) (uint32_t)
	 * 4: Metadata Layout Version (uint8_t)
	 *
	 *
	 * Image Area Memory Map
	 *
	 * 0: Image Magic Number (0x8B)
	 * 1: Image Area Layout Version (1) (uint8_t)
	 * 2-5: Image Size (bytes) (uint32_t)
	 * 6-9: Image Download Time (uint32_t unix seconds)
	 * 10-11: Image Version (uint16_t)
	 * 12-44: Image MD5 checksum
	 * 45-4095: Reserved
	 * 4096+: Image Bytes
	 *
	 * Srec Area Memory Map
	 *
	 * 0: Srec Magic Number (0x8C)
	 * 1: Srec Area Layout Version (1) (uint8_t)
	 * 2-5: Srec Size (bytes) (uint32_t)
	 * 6-9: Srec Download Time (uint32_t unix seconds)
	 * 10-11: Srec Version (uint16_t)
	 * 12-44: Srec MD5 checksum
	 * 45-4095: Reserved
	 * 4096+: Srec Bytes
	 *
	 *
 */

/*
 * STATUS REGISTER - 1 byte
 * bit definitions
 *
 *
 *
 *	Bit 7 - Status register write enable/disable
		0 = Enabled 1 = Disabled
		Nonvolatile bit : Used with the W#/VPP signal to enable or disable writing to the statusregister. A one-time program- mable bit used to lock permanently the entire statusregis- t er.

	Bit 5 - Top/bottom
		0 = Top
		1 = Bottom
		Nonvolatile bit: Determineswhether the protected mem- ory area defined by the block protect bitsstartsfrom the top or bottom of the memory array.

	Bits 6, 4:2 - Block protect 3–0
		See Protected Area Sizes–Upper Area and Lower Area tablesin Device Protection
		Nonvolatile bit: Definesmemory to be software protec- ted against PROGRAM or ERASE operations. When one or more block protect bitsisset to 1, a designated memory area is protected from PROGRAM and ERASE operations.

	Bit 1 - Write enable latch
		0 = Cleared (Default) 1 = Set
		Volatile bit: The device alwayspowersup with thisbit cleared to prevent inadvertent WRITESTATUSREGISTER, PROGRAM, or ERASE operations. To enable these opera- tions, the WRITE ENABLE operation must be executed first to set thisbit.

	Bit 0 - Write in progress
		0 = Ready 1 = Busy
		Volatile bit: Indicatesif one of the following command cycles is in progress:
			WRITE STATUSREGISTER
			WRITE NONVOLATILE CONFIGURATION REGISTER
			PROGRAM ERASE

 */

/*
 * FLAG STATUS REGISTER - 1 byte
 * bit definitions
 *
 * 	Bit 7 - Program or erase controller
		0 = Busy 1 = Ready
		Status bit : Indicates whether a PROGRAM, ERASE, WRITE STATUSREGISTER, or WRITE NONVOLATILE CON- FIGURATION command cycle is in progress.

	Bit 6 - Erase suspend
		0 = Not in effect 1 = In effect
		Status bit : Indicates whether an ERASE operation has been or isgoing to be suspended.

	Bit 5 - Erase
		0 = Clear
		1 = Failure or protection error
		Error bit : Indicates whether an ERASE operation has succeeded or failed.

	Bit 4 - Program
		0 = Clear
		1 = Failure or protection error
		Error bit : Indicates whether a PROGRAM operation has succeeded or failed. Also indicatesan attempt to pro- gram a 0 to a 1 when VPP = VPPH and the data pattern is a multiple of 64 bits.

	Bit 3 - VPP
		0 = Enabled
		1 = Disabled (Default)
		Error bit: Indicatesan invalid voltage on VPP during a PROGRAM or ERASEoperation.

	Bit 2 - Program suspend
		0 = Not in effect 1 = In effect
		Status bit : Indicates whether a PROGRAM operation hasbeen or isgoing to be suspended.

	Bit 1 - Protection
		0 = Clear
		1 = Failure or protection error
		Error bit : Indicates whether an ERASE or a PROGRAM operation hasattempted to modify the protected array sector, or whether a PROGRAM operation hasattemp- ted to accessthe locked OTPspace.


 */

#include "FlashInterface.h"
#include "byte_parsing.h"
#include "fluid_board.h"
#include "FluidLogging.h"
#include "FlashTypes.h"

#include "md5.h"




static void _waitForWriteComplete();
static void _eraseSectorAtAddress(int address);
static void _readMemory(uint8_t *buffer, flash_transfer_t *transfer, boolean verbose);
static bool _writeWithVerify(uint8_t *buffer, uint32_t address, uint16_t length);
static void _initializeMemory();
static void sendWriteEnable();
static uint8_t readStatusRegister();
static uint8_t readFlagStatusRegister();
//static void writeStatusRegister();
static void _waitForFlashReady();
static void eraseSubsector(int subsectorIndex);
//static void eraseSubsectorAtAddress(int address);
static void _writeMemory(uint8_t *buffer, flash_transfer_t *transfer, boolean verbose);
static void flash_spi_init();
static void flash_spi_end();
static void flash_spi_select();
static void flash_spi_deselect();
static address_bytes_t convertAddressToBytes(int address);
static void flash_tx(uint8_t *buffer, int length);
static void flash_rx(uint8_t *buffer, int length);
static void flash_tx_silent(uint8_t *buffer, int length);
static void flash_rx_silent(uint8_t *buffer, int length);


// =============================================================================
// PUBLIC FUNCTIONS
// =============================================================================


void FlashInterface::connect()
{
//	FluidLogging::info("connect");
	flash_spi_init();
}

void FlashInterface::disconnect()
{
//	FluidLogging::info("disconnect");
	flash_spi_end();
}

void FlashInterface::initializeMemory()
{
	_initializeMemory();
}

bool FlashInterface::writeWithVerify(uint8_t *buffer, uint32_t address, uint16_t length)
{
	return _writeWithVerify(buffer, address, length);
}

bool FlashInterface::writeWithVerifyAndRetry(uint8_t *buffer, uint32_t address, uint16_t length, int numRetries)
{
	int tryCount = 0;
	int maxAttempts = numRetries + 1;
	bool match = false;
	while (!match && tryCount < maxAttempts) {
		match = _writeWithVerify(buffer, address, length);
		tryCount++;
		if (!match) {
			LOG_INFO("Write failed, retrying %i more times.", maxAttempts - tryCount);
			delay(50);
		}
	}
	return match;
}

void FlashInterface::waitForFlashReady()
{
	_waitForFlashReady();
}

void FlashInterface::waitForWriteComplete()
{
	_waitForWriteComplete();
}

void FlashInterface::eraseSectorAtAddress(int address)
{
	_eraseSectorAtAddress(address);
}

bool FlashInterface::readMemory(uint8_t *buffer, uint32_t address, uint16_t length)
{
	flash_transfer_t transfer;

	transfer.address = address;
	transfer.length = length;

	_readMemory(buffer, &transfer, false);

	return transfer.bytesTransferred == length;
}

bool FlashInterface::readMemoryVerbose(uint8_t *buffer, uint32_t address, uint16_t length)
{
	flash_transfer_t transfer;

	transfer.address = address;
	transfer.length = length;

	_readMemory(buffer, &transfer, true);

	return transfer.bytesTransferred == length;
}


bool FlashInterface::writeMemory(uint8_t *buffer, uint32_t address, uint16_t length)
{
	flash_transfer_t transfer;

	transfer.address = address;
	transfer.length = length;

	_writeMemory(buffer, &transfer, false);

	return transfer.bytesTransferred == length;
}

bool FlashInterface::writeMemoryVerbose(uint8_t *buffer, uint32_t address, uint16_t length)
{
	flash_transfer_t transfer;

	transfer.address = address;
	transfer.length = length;

	_writeMemory(buffer, &transfer, true);

	return transfer.bytesTransferred == length;
}




// =============================================================================
// PRIVATE FUNCTIONS
// =============================================================================

void _initializeMemory()
{
	uint8_t buffer[5];
	flash_transfer_t transfer;

	uint32_t magicNumber = FLASH_INIT_MAGIC_NUMBER;
	uint8_t version = 1;

	memcpy(buffer, &magicNumber, 4);
	memcpy(&buffer[4], &version, 1);

	LOG_INFO("Erasing first subsector");
	eraseSubsector(0);

	LOG_INFO("Waiting for erase...");
	_waitForFlashReady();

	LOG_INFO("Writing initialization buffer to address zero");
	transfer.address = 0;
	transfer.length = 5;
	_writeMemory(buffer, &transfer, false);

	LOG_INFO("Waiting for write complete...");
	_waitForFlashReady();
}

bool _writeWithVerify(uint8_t *buffer, uint32_t address, uint16_t length)
{

	flash_transfer_t transfer;
	int ii;
	uint8_t rxBuff[FLASH_PAGE_SIZE];


//	uint8_t status = readStatusRegister();
//	uint8_t flagStatus = readFlagStatusRegister();
//
//	Serial.printlnf("Before write, flags: %x %x", status, flagStatus);

	_waitForFlashReady();

	transfer.address = address;
	transfer.length = length;
	_writeMemory(buffer, &transfer, false);

//	waitForFlashReady();

//	status = readStatusRegister();
//	flagStatus = readFlagStatusRegister();
//
//	Serial.printlnf("After write, flags: %x %x", status, flagStatus);

	transfer.address = address;
	transfer.length = length;
	_readMemory(rxBuff, &transfer, false);

	bool match = true;
	bool hadNonZero = false;
	for (ii=0; ii<transfer.length; ii++){
		if (rxBuff[ii] != 0){
			hadNonZero = true;
		}
		if (rxBuff[ii] != buffer[ii]){
			match = false;
			break;
		}
	}

	if (!match){
		LOG_INFO("Error: %i-byte flash write not verified after %i bytes, hnz=%i, addr: 0x%x", length, ii, hadNonZero, address);
		Serial.print("Wrote: ");
		for (ii=0; ii<transfer.length; ii++){
			Serial.printf("%x ", buffer[ii]);
		}
		Serial.print("\nRead: ");
		for (ii=0; ii<transfer.length; ii++){
			Serial.printf("%x ", rxBuff[ii]);
		}
		Serial.println("");
	} else {
//		Serial.printlnf("Success: %i-byte flash write verified, addr: 0x%x", length, address);
	}

	return match;
}

void _waitForFlashReady()
{
	uint8_t status;
	uint8_t flagStatus;

	unsigned long start = millis();
	bool timeout = false;
	bool ready = false;

//	FluidLogging::info("Waiting for flash ready...");

	while (!ready && !timeout) {

		status = readStatusRegister();
		flagStatus = readFlagStatusRegister();

		ready = (flagStatus & 0x80) && !(status & 0x1);

		timeout = millis() - start > FLASH_OPERATION_TIMEOUT_MS;

		delay(1);

	}
//	Serial.printlnf("Flash ready, status: %x, flag: %x", status, flagStatus);
//	if (retries > 0){
//		Serial.print('\n');
//	}

	if (!ready && timeout){
		LOG_INFO("Warning, waitForFlashReady failed to find ready flash: %x, %x", status, flagStatus);
	}

}

void _waitForWriteComplete()
{
	uint8_t status = readStatusRegister();
	int retries = 0;

	while ((status & 0x1) && retries++ < 10000) {

		status = readStatusRegister();

//		if ((status & 0x1)){
//			Serial.print('.');
//		}

		delay(1);

	}
	LOG_INFO("Write complete, status: %x", status);
//	if (retries > 0){
//		Serial.print('\n');
//	}

}

void sendWriteEnable()
{
	uint8_t txBuffer[1];
	txBuffer[0] = FLASH_COMMAND_WRITE_ENABLE;
	flash_spi_select();
	flash_tx_silent(txBuffer, 1);
	flash_spi_deselect();
}

uint8_t readStatusRegister()
{
	uint8_t txBuffer[1];
	txBuffer[0] = FLASH_COMMAND_READ_STATUS_REGISTER;

	uint8_t result;

	flash_spi_select();
	flash_tx_silent(txBuffer, 1);
	flash_rx_silent(&result, 1);
	flash_spi_deselect();

	return result;
}

uint8_t readFlagStatusRegister()
{
	uint8_t txBuffer[1];
	txBuffer[0] = FLASH_COMMAND_READ_FLAG_STATUS_REGISTER;

	uint8_t result;

	flash_spi_select();
	flash_tx_silent(txBuffer, 1);
	flash_rx_silent(&result, 1);
	flash_spi_deselect();

	return result;
}

void eraseSubsector(int subsectorIndex)
{
	if (subsectorIndex > 4095){
		return;
	}

	sendWriteEnable();

	int address = subsectorIndex * 4096;

	address_bytes_t addressBytes = convertAddressToBytes(address);

	uint8_t txBuffer[4];
	txBuffer[0] = FLASH_COMMAND_ERASE_SUBSECTOR;
	txBuffer[1] = addressBytes.a2;
	txBuffer[2] = addressBytes.a1;
	txBuffer[3] = addressBytes.a0;

	flash_spi_select();
	flash_tx(txBuffer, 4);
	flash_spi_deselect();
}

//void eraseSubsectorAtAddress(int address)
//{
//	sendWriteEnable();
//
//	address_bytes_t addressBytes = convertAddressToBytes(address);
//
//	uint8_t txBuffer[4];
//	txBuffer[0] = FLASH_COMMAND_ERASE_SUBSECTOR;
//	txBuffer[1] = addressBytes.a2;
//	txBuffer[2] = addressBytes.a1;
//	txBuffer[3] = addressBytes.a0;
//
//	flash_spi_select();
//	flash_tx(txBuffer, 4);
//	flash_spi_deselect();
//}

void _eraseSectorAtAddress(int address)
{
//	Serial.printlnf("Erasing sector at address: 0x%x", address);
	sendWriteEnable();

	address_bytes_t addressBytes = convertAddressToBytes(address);

	uint8_t txBuffer[4];
	txBuffer[0] = FLASH_COMMAND_ERASE_SECTOR;
	txBuffer[1] = addressBytes.a2;
	txBuffer[2] = addressBytes.a1;
	txBuffer[3] = addressBytes.a0;

	flash_spi_select();
	flash_tx_silent(txBuffer, 4);
	flash_spi_deselect();
}

void _writeMemory(uint8_t *buffer, flash_transfer_t *transfer, boolean verbose)
{
//	FluidLogging::info("Sending write enable");
	sendWriteEnable();
	_waitForFlashReady();

	//#ifdef FLASH_SPI_VERBOSE
	//	Serial.printlnf("Writing %i bytes at address 0x%02x: ", count, address);
	//#endif

	address_bytes_t addressBytes = convertAddressToBytes(transfer->address);

	int bufferSize = 4 + transfer->length;

	uint8_t txBuffer[bufferSize];
	txBuffer[0] = FLASH_COMMAND_PROGRAM_PAGE;
	txBuffer[1] = addressBytes.a2;
	txBuffer[2] = addressBytes.a1;
	txBuffer[3] = addressBytes.a0;

	for (int ii=0; ii<transfer->length; ii++){
		txBuffer[ii + 4] = buffer[ii];
	}

	flash_spi_select();
	if (verbose){
		flash_tx(txBuffer, bufferSize);
	} else {
		flash_tx_silent(txBuffer, bufferSize);
	}
	flash_spi_deselect();

	_waitForFlashReady();

	transfer->bytesTransferred = transfer->length;
}


void _readMemory(uint8_t *buffer, flash_transfer_t *transfer, boolean verbose)
{
	address_bytes_t addressBytes = convertAddressToBytes(transfer->address);

	uint8_t txBuffer[4];
	txBuffer[0] = FLASH_COMMAND_READ_ADDRESS;
	txBuffer[1] = addressBytes.a2;
	txBuffer[2] = addressBytes.a1;
	txBuffer[3] = addressBytes.a0;

	if (transfer->address > 0xFFFFFF){
		LOG_INFO("Warning, tried to read address beyond flash space: %x", transfer->address);
	} else if (transfer->address + transfer->length > 0xFFFFFF){
		transfer->bytesTransferred = 0xFFFFFF - transfer->address + 1;
	} else {
		transfer->bytesTransferred = transfer->length;
	}

	flash_spi_select();
	if (verbose){
		flash_tx(txBuffer, 4);
		flash_rx(buffer, transfer->length);
	} else {
		flash_tx_silent(txBuffer, 4);
		flash_rx_silent(buffer, transfer->length);
	}
	flash_spi_deselect();
}



address_bytes_t convertAddressToBytes(int address)
{
	address_bytes_t bytes;

	bytes.a0 = address & 0xFF;
	bytes.a1 = (address >> 8) & 0xFF;
	bytes.a2 = (address >> 16) & 0xFF;

	return bytes;
}


void flash_spi_init()
{
	FLASH_SPI.begin(SPI_MODE_MASTER, PIN_FLASH_SPI_SS);
	delay(100);

	FLASH_SPI.setClockSpeed(SPI_FLASH_MHZ, MHZ);
//	FLASH_SPI.setClockSpeed(1, MHZ);

	// USE SPI MODE 0: CPOL=0, CPHA=0
	// https://en.wikipedia.org/wiki/Serial_Peripheral_Interface_Bus#Mode_numbers
	FLASH_SPI.setDataMode(SPI_MODE0);
}

void flash_spi_end()
{
	FLASH_SPI.end();
}

void flash_spi_select()
{
//	FluidLogging::info("flash_spi_select()");
	digitalWrite(PIN_FLASH_SPI_SS,LOW);
}

void flash_spi_deselect()
{
//	FluidLogging::info("flash_spi_deselect()");
	digitalWrite(PIN_FLASH_SPI_SS,HIGH);
}




void flash_tx_silent(uint8_t *buffer, int length)
{
	for (int ii=0; ii<length; ii++){
		FLASH_SPI.transfer(buffer[ii]);
	}
}

void flash_rx_silent(uint8_t *buffer, int length)
{
	for (int ii=0; ii<length; ii++){
		buffer[ii] = FLASH_SPI.transfer(0);
	}
}


void flash_tx(uint8_t *buffer, int length)
{
//	uint8_t response;
#ifdef FLASH_SPI_VERBOSE
	Serial.print("TX: ");
#endif
	for (int ii=0; ii<length; ii++){
#ifdef FLASH_SPI_VERBOSE
		Serial.printf("%x ", buffer[ii]);
#endif
		FLASH_SPI.transfer(buffer[ii]);

//#ifdef FLASH_SPI_VERBOSE
//		Serial.printf(" (%x) ", response);
//#endif
	}
#ifdef FLASH_SPI_VERBOSE
	Serial.print("\n");
#endif
}

void flash_rx(uint8_t *buffer, int length)
{
#ifdef FLASH_SPI_VERBOSE
	Serial.print("RX: ");
#endif
	for (int ii=0; ii<length; ii++){
		buffer[ii] = FLASH_SPI.transfer(0);
#ifdef FLASH_SPI_VERBOSE
		Serial.printf("%x ", buffer[ii]);
#endif
	}
#ifdef FLASH_SPI_VERBOSE
	Serial.print("\n");
#endif
}

