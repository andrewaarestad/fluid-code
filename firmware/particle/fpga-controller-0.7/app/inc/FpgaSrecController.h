/*
 * FpgaSrecController.h
 *
 *  Created on: Oct 6, 2018
 *      Author: andrew
 */

#ifndef APP_INC_FPGASRECCONTROLLER_H_
#define APP_INC_FPGASRECCONTROLLER_H_

#include <fbsp.h>
#include "FlashTypes.h"


class FpgaSrecController {

public:

	static void startSrecTransfer(stored_fpga_image_info_t *firmwareImage);

	static void srecResponsePacketReceived(packet_header_t *header);

	static void tick_1hz();

private:

	static void sendNextSrecPacket();

};


#endif /* APP_INC_FPGASRECCONTROLLER_H_ */
