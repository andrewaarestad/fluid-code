#include "FlashScripts.h"
#include "FlashOperations.h"
#include "FlashInterface.h"

void FlashScripts::loadSrecPacketBlock(uint32_t address, int num_bytes, uint8_t *buffer)
{
	FlashInterface::connect();
	FlashInterface::readMemory(buffer, address, num_bytes);
	FlashInterface::disconnect();
}
