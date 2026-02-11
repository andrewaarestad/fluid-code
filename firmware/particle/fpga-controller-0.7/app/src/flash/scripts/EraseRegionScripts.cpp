#include "FlashScripts.h"
#include "FlashOperations.h"
#include "FlashInterface.h"

void FlashScripts::eraseImageDownloadRegion()
{
	FlashInterface::connect();
	FlashOperations::eraseRegion(SECTOR_ADDRESS_DOWNLOADING_IMAGE, IMAGE_SIZE_SECTORS);
	FlashInterface::disconnect();
}

void FlashScripts::eraseSrecDownloadRegion()
{
	FlashInterface::connect();
	FlashOperations::eraseRegion(SECTOR_ADDRESS_DOWNLOADING_SREC, SREC_SIZE_SECTORS);
	FlashInterface::disconnect();
}

void FlashScripts::erasePrimaryImageRegion()
{
	FlashInterface::connect();
	FlashOperations::eraseRegion(SECTOR_ADDRESS_PRIMARY_IMAGE, IMAGE_SIZE_SECTORS);
	FlashInterface::disconnect();
}

void FlashScripts::erasePrimarySrecRegion()
{
	FlashInterface::connect();
	FlashOperations::eraseRegion(SECTOR_ADDRESS_PRIMARY_SREC, SREC_SIZE_SECTORS);
	FlashInterface::disconnect();
}
