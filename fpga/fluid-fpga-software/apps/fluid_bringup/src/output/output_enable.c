
#include "output_enable.h"

typedef struct {

	bool packet_enabled_1hz_data;
	bool packet_enabled_high_rate_data;
	bool packet_enabled_debug_log;

} output_enable_local_t;

output_enable_local_t _local;

void output_enable_init()
{
	_local.packet_enabled_1hz_data = true;
	_local.packet_enabled_high_rate_data = false;
	_local.packet_enabled_debug_log = true;
}

bool output_enable_is_packet_output_enabled(packet_type_enum_t type)
{
	switch (type) {
		case PACKET_TYPE_FPGA_1HZ_DATA:
			return _local.packet_enabled_1hz_data;

		case PACKET_TYPE_FPGA_HIGH_RATE_RAW_DATA:
			return _local.packet_enabled_high_rate_data;

		case PACKET_TYPE_FPGA_DEBUG_LOG:
			return _local.packet_enabled_debug_log;

		default:
			return false;
	}
}

void output_enable_set_packet_enabled(packet_type_enum_t type, bool enabled) 
{
	switch (type) {
		case PACKET_TYPE_FPGA_1HZ_DATA:
			_local.packet_enabled_1hz_data = enabled;
			break;

		case PACKET_TYPE_FPGA_HIGH_RATE_RAW_DATA:
			_local.packet_enabled_high_rate_data = enabled;
			break;

		case PACKET_TYPE_FPGA_DEBUG_LOG:
			_local.packet_enabled_debug_log = enabled;
			break;

		default:
			break;
	}	
}
