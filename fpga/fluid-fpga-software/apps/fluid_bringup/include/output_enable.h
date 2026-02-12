#ifndef _FLUID_OUTPUT_ENABLE_H_
#define _FLUID_OUTPUT_ENABLE_H_

#include "packet_types.h"

void output_enable_init();
bool output_enable_is_packet_output_enabled(packet_type_enum_t type);
void output_enable_set_packet_enabled(packet_type_enum_t type, bool enabled);

#endif
