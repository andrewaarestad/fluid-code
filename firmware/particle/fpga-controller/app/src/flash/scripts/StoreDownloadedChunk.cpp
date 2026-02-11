#include "FlashScripts.h"
#include "FluidLogging.h"
#include "PhotonWatchdogs.h"
#include "FlashInterface.h"

void storeDownloadedChunk(byte *bytes, int length, int baseOffset, int offset)
{
	int baseAddress = baseOffset + offset;
	int bytesStored = 0;
	int bytesLeftInPage;
	int bytesToTransfer;
	int bytesLeft = length;
	int retriesLeft;
	bool success;
	byte *bufferPointer;

//	LOG_INFO("Storing download chunk: %i bytes, address: %06x", bytesLeft, baseAddress);

	while(bytesLeft > 0){

		PhotonWatchdogs::tickle();

		bytesLeftInPage = FLASH_PAGE_SIZE - ((baseAddress + bytesStored) % FLASH_PAGE_SIZE);

		if (bytesLeft <= bytesLeftInPage){
			bytesToTransfer = bytesLeft;
		} else {
			bytesToTransfer = bytesLeftInPage;
		}

		bufferPointer = bytes + bytesStored;
//		LOG_INFO(" - bl: %i, blip: %i, btt: %i, bs: %i, ba: 0x%x", bytesLeft, bytesLeftInPage, bytesToTransfer, bytesStored, baseAddress);

		retriesLeft = 1;
		success = false;
		while (retriesLeft-- > 0 && !success){
			success = FlashInterface::writeWithVerify(bufferPointer, baseAddress + bytesStored, bytesToTransfer);
		}

		bytesStored += bytesToTransfer;
		bytesLeft -= bytesToTransfer;
	}
}

void FlashScripts::storeDownloadedSrecChunk(uint8_t *bytes, int length, int offset)
{
	FlashInterface::connect();
	storeDownloadedChunk(bytes, length, SECTOR_ADDRESS_DOWNLOADING_SREC + SREC_AREA_OFFSET, offset);
	FlashInterface::disconnect();
}

void FlashScripts::storeDownloadedImageChunk(uint8_t *bytes, int length, int offset)
{
	FlashInterface::connect();
	storeDownloadedChunk(bytes, length, SECTOR_ADDRESS_DOWNLOADING_IMAGE + IMAGE_AREA_OFFSET, offset);
	FlashInterface::disconnect();
}


