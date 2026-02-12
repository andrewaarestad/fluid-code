

#ifndef FLUID_BRINGUP_PACKET_HANDLER_H_H
#define FLUID_BRINGUP_PACKET_HANDLER_H_H

#include "packet_types.h"

void packet_handler_handle_valid_packet(packet_header_t *header, uint8_t *bodyBuffer);

#endif //FLUID_BRINGUP_PACKET_HANDLER_H_H
