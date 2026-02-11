/*
 * packet_decoder.h
 *
 *  Created on: Oct 6, 2018
 *      Author: andrew
 */

#ifndef APP_INC_PACKET_DECODER_H_
#define APP_INC_PACKET_DECODER_H_

#include <stdint.h>
#include "packet_defines.h"

#if defined (__cplusplus)
extern "C" {
#endif

typedef void(*packet_decoder_callback)(packet_header_t *,uint8_t *);
void packet_decoder_init(packet_decoder_callback callback);
void packet_decoder_received_byte(uint8_t byte);
void packet_decoder_finished_receiving();

#if defined (__cplusplus)
}
#endif

#endif /* APP_INC_PACKET_DECODER_H_ */
