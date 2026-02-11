/*
 * FpgaSerialInterface.h
 *
 *  Created on: Oct 6, 2018
 *      Author: andrew
 */

#ifndef APP_INC_FPGASERIALINTERFACE_H_
#define APP_INC_FPGASERIALINTERFACE_H_

#include <fbsp.h>


class FpgaSerialInterface {


public:

	static void init();
    static void tick_loop();
    static void tick_1hz();
    static void packet_decoder_callback(packet_header_t *header, uint8_t *body);
    static void sendBytes(uint8_t *bytes, int length);

private:




};



#endif /* APP_INC_FPGASERIALINTERFACE_H_ */
