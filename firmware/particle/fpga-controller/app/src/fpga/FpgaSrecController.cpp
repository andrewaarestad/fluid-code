#include "FpgaSrecController.h"
#include "FpgaRuntimeController.h"
//#include "FlashOperations.h"
#include "FpgaSerialInterface.h"
#include <fbsp.h>
#include "FluidLogging.h"
#include "FlashTypes.h"
#include "FlashScripts.h"
#include "math.h"
#include <cstring>
#include "application.h"

//typedef enum {
//	FPGA_SREC_STATE_WAITING_FOR_HEARTBEAT,
//	FPGA_SREC_STATE_WAITING_FOR_SREC_ACK,
//	FPGA_SREC_STATE_WAITING_FOR_STARTUP_COMPLETE
//} fpga_srec_state_t;

#define MAX_BAD_CRC_RETRIES 5
#define SREC_PACKET_NUM_BYTES 450

typedef struct {

//	fpga_srec_state_t state;
	stored_fpga_image_info_t bootImageMetadata;

	int bytesTransferred;
	int nextPacketStartOffset;

	uint8_t flashBuffer[SREC_PACKET_NUM_BYTES];
	uint8_t packetBuffer[SREC_PACKET_NUM_BYTES + FBSP_PACKET_BUFFER_MIN_SIZE];

	int num_retries;

	int current_block_address;
	int current_block_size;

	int packets_sent;
	int expected_packet_count;

	int bytesRemaining;

	float percentComplete;

} fpga_srec_controller_local_t;

static fpga_srec_controller_local_t _local;


void FpgaSrecController::startSrecTransfer(stored_fpga_image_info_t *firmwareImage)
{
	memcpy(&_local.bootImageMetadata, firmwareImage, sizeof(stored_fpga_image_info_t));
//	_local.state = FPGA_SREC_STATE_WAITING_FOR_HEARTBEAT;

	_local.nextPacketStartOffset = 0;
	_local.bytesTransferred = 0;
	_local.percentComplete = 0;
	_local.bytesRemaining = _local.bootImageMetadata.srecData.numBytes - _local.bytesTransferred;

	_local.packets_sent = 0;
	_local.expected_packet_count = (int)ceil((double)_local.bootImageMetadata.srecData.numBytes / SREC_PACKET_NUM_BYTES);

	LOG_INFO("Booting SREC @ address: %06x, %i bytes", _local.bootImageMetadata.srecData.address, _local.bootImageMetadata.srecData.numBytes);

	sendNextSrecPacket();
}

static void srecBootFailed()
{
	LOG_ERROR("SREC Boot Failed!");
}

void FpgaSrecController::tick_1hz()
{
	if (_local.bytesRemaining > 0) {
		LOG_INFO("SREC boot: %s%% complete, %i / %i packets sent (size = %i bytes) : addr: %06x, seq: %i, bytes remaining: %i",
						String(_local.percentComplete * 100,2).c_str(),
						_local.packets_sent,
						_local.expected_packet_count,
						_local.current_block_size,
						_local.current_block_address,
						_local.packetBuffer[5],
						_local.bytesRemaining);
	} else {
		LOG_INFO("SREC boot complete, waiting for FPGA boot packet");
	}
}

static void sendPacket(int flash_address, int num_bytes)
{
	FlashScripts::loadSrecPacketBlock(flash_address, num_bytes, _local.flashBuffer);
	int packetSize = packet_type_bootloader_srec_encode(_local.flashBuffer, num_bytes, _local.packetBuffer);
	FpgaSerialInterface::sendBytes(_local.packetBuffer, packetSize);
	_local.packets_sent++;
	_local.bytesTransferred += num_bytes;
	_local.bytesRemaining = _local.bootImageMetadata.srecData.numBytes - _local.bytesTransferred;

//	LOG_INFO("Sent %i-byte srec packet %i / %i: addr: %06x, seq: %i, bytes remaining: %i",
//					_local.current_block_size,
//					_local.packets_sent,
//					_local.expected_packet_count,
//					_local.current_block_address,
//					_local.packetBuffer[5],
//					_local.bytesRemaining);
}

static void resendLastPacket()
{
	LOG_INFO("Resending last SREC packet");
	sendPacket(_local.current_block_address, _local.current_block_size);
}

void FpgaSrecController::srecResponsePacketReceived(packet_header_t *header)
{
	if (packet_utils_status_word_is_ack(header)) {
		LOG_INFO("SREC response (seq: %i) is ACK", header->sequence);
		sendNextSrecPacket();
	} else if (packet_utils_status_word_is_crc_bad(header)) {

		if (_local.num_retries < MAX_BAD_CRC_RETRIES) {

			_local.num_retries++;

			LOG_INFO("SREC response is NACK (bad crc), resending packet %i more times.", MAX_BAD_CRC_RETRIES - _local.num_retries);
			resendLastPacket();
		} else {
			LOG_ERROR("Bad CRC too many times, SREC boot failed");
			srecBootFailed();
		}
	} else {
		LOG_INFO("SREC response (seq: %i) is NACK: %x", header->status_word, header->sequence);
		if (packet_utils_status_word_is_rejected(header)) {
			LOG_INFO("Bootloader rejected SREC packet %i", header->sequence);
		}
		srecBootFailed();
	}
}

void FpgaSrecController::sendNextSrecPacket()
{
//	LOG_INFO("FpgaSrecController: Sending next srec block");
	_local.num_retries = 0;
	_local.percentComplete = (float)_local.bytesTransferred / _local.bootImageMetadata.srecData.numBytes;

	if (_local.bytesRemaining <= 0) {
//		_local.state = FPGA_SREC_STATE_WAITING_FOR_STARTUP_COMPLETE;
		LOG_INFO("No more packets to send, waiting for Microblaze to send boot complete packet.");
	} else {

		_local.current_block_address = _local.bootImageMetadata.srecData.address + _local.nextPacketStartOffset;
		_local.current_block_size = SREC_PACKET_NUM_BYTES;

		if (_local.current_block_size > _local.bytesRemaining) {
			LOG_INFO("bytesRemaining was less than transfer block size, capping: %i to: %i", _local.current_block_size, _local.bytesRemaining);
			_local.current_block_size = _local.bytesRemaining;
		}



//		LOG_INFO("Sending packet with %i bytes (%i left) addr: %06x", _local.current_block_size, bytesRemaining, _local.current_block_address);

		sendPacket(_local.current_block_address, _local.current_block_size);

//		LOG_INFO("Next packet will be at: %06x (this packet is %i bytes)", _local.bootImageMetadata.srecData.address + _local.nextPacketStartOffset, _local.current_block_size);

		_local.nextPacketStartOffset += _local.current_block_size;
	}
}
