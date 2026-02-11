/*
 * TcpStreamer.h
 *
 *  Created on: Jun 26, 2017
 *      Author: andrew
 */

#ifndef APP_SRC_NETWORKING_TCPSTREAMER_H_
#define APP_SRC_NETWORKING_TCPSTREAMER_H_

#include "FpgaSpiInterface.h"
#include "packet_defines.h"

class TcpStreamer {

public:

	static void ensureInit();
	static void tick_loop();
	static void send(meter_readings_t *readings);
	static void forwardPacket(packet_header_t *header, uint8_t *body);

};

#endif /* APP_SRC_NETWORKING_TCPSTREAMER_H_ */
