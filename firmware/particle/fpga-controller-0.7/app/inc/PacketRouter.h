/*
 * PacketRouter.h
 *
 *  Created on: Oct 6, 2018
 *      Author: andrew
 */

#ifndef APP_INC_PACKETROUTER_H_
#define APP_INC_PACKETROUTER_H_

#include "packet_defines.h"

class PacketRouter {

public:

	static void packetReceived(packet_header_t *header, uint8_t *body);


};


#endif /* APP_INC_PACKETROUTER_H_ */
