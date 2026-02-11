#include "FpgaSerialInterface.h"
#include "SerialBufferRK.h"
#include "FluidLogging.h"
#include "PacketRouter.h"
#include <fbsp.h>

SerialBuffer<1024> serBuf(Serial1);

void fbsp_log_callback(const char *message)
{
	LOG_INFO("%s", message);
}

void fbsp_packet_decoder_callback(packet_header_t *header, uint8_t *body)
{
//	LOG_INFO("fbsp_packet_decoder_callback()");
	PacketRouter::packetReceived(header, body);
}

void FpgaSerialInterface::init()
{
	fbsp_log_init(&fbsp_log_callback);
//	LOG_INFO("Setting packet decoder callback: %x", (uint32_t)(&fbsp_packet_decoder_callback));
	packet_decoder_init(&fbsp_packet_decoder_callback);
}

void FpgaSerialInterface::tick_loop()
{
	int bytesRead = 0;
	while (serBuf.available()) {
		packet_decoder_received_byte(serBuf.read());
		bytesRead++;
	}
	if (bytesRead > 0) {
//		LOG_INFO("Read %i bytes", bytesRead);
		packet_decoder_finished_receiving();
	}
}

void FpgaSerialInterface::tick_1hz()
{

}

void FpgaSerialInterface::sendBytes(uint8_t *bytes, int length)
{
	Serial1.write(bytes, length);
}
