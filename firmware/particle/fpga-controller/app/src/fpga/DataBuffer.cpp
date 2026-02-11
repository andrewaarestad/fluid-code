
#include "DataBuffer.h"
#include "FluidLogging.h"

#include <string.h>

//#define BUFFER_SIZE 20
//#define BUFFER_SIZE 320
#define BUFFER_SIZE 140




// ============================================================================
// PRIVATE DATA
// ============================================================================

static data_buffer_record_t records_buffer[BUFFER_SIZE];

int DataBuffer::_readIdx;
int DataBuffer::_writeIdx;
int DataBuffer::_count;

// ============================================================================
// PUBLIC FUNCTIONS
// ============================================================================

void DataBuffer::init() {
	_readIdx = 0;
	_writeIdx = BUFFER_SIZE - 1;
	_count = 0;
}

void DataBuffer::push(meter_readings_t *readings)
{
	if (_count < BUFFER_SIZE){
		_count++;
	} else if (_count == BUFFER_SIZE){
		LOG_ERROR("Warning, data lost from buffer.");
		incrementReadIndex();
	}

	incrementWriteIndex();

//	FluidLogging::info("Buffer push: w= %i, r= %i, N= %i", _writeIdx, _readIdx, _count);

	data_buffer_record_t record;

	record.accumulation = readings->accumulation;
	record.flow_gpm = readings->output_flow_rate;
	record.signal_strength = readings->signal_strength;
	record.signal_strength_metric = readings->signal_strength_metric;
	record.temperature = readings->output_temperature;
	record.timestamp = readings->p1_read_timestamp;

	memcpy(&records_buffer[_writeIdx], &record, sizeof(data_buffer_record_t));
}

void DataBuffer::pushFpgaMeasurements(packet_type_fpga_1hz_measurement_data_body_t *packet)
{
	if (_count < BUFFER_SIZE){
		_count++;
	} else if (_count == BUFFER_SIZE){
		LOG_ERROR("Warning, data lost from buffer.");
		incrementReadIndex();
	}

	incrementWriteIndex();

//	FluidLogging::info("Buffer push: w= %i, r= %i, N= %i", _writeIdx, _readIdx, _count);


	data_buffer_record_t record;

		// TODO: WE ARE MISSING SOME VALUES

	record.accumulation = packet->accumulation;
	record.flow_gpm = packet->flow_gpm;
	record.signal_strength = packet->signal_strength;
	record.signal_strength_metric = 5;					// TODO: PULL SIGNAL STRENGTH METRIC TO HELPER CLASS
	record.temperature = packet->temperature;
	record.timestamp = packet->rxTimestamp;

//	record.accumulation = packet->accumulation;
//	record.flow_gpm = packet->output_flow_rate;
//	record.signal_strength = packet->signal_strength;
//	record.signal_strength_metric = packet->signal_strength_metric;
//	record.temperature = packet->output_temperature;
//	record.timestamp = packet->p1_read_timestamp;

	memcpy(&records_buffer[_writeIdx], &record, sizeof(data_buffer_record_t));
}

bool DataBuffer::get(int index, data_buffer_record_t *readings)
{
	int targetIndex = 0;
	if (_count <= 0) {
		LOG_ERROR("Pop: buffer empty.");
		return false;
	} else {
		targetIndex = _readIdx + index;

		if (targetIndex >= BUFFER_SIZE){
			targetIndex -= BUFFER_SIZE;
		}

		memcpy(readings, &records_buffer[targetIndex], sizeof(data_buffer_record_t));

		return true;
	}
}

void DataBuffer::clear()
{
	_readIdx = 0;
	_writeIdx = BUFFER_SIZE - 1;
	_count = 0;

}

bool DataBuffer::peek(data_buffer_record_t *readings)
{
	if (_count <= 0) {
		LOG_ERROR("Peek: buffer empty.");
		return false;
	} else {
		memcpy(readings, &records_buffer[_readIdx], sizeof(data_buffer_record_t));
		return true;
	}
}

int DataBuffer::count()
{
	return _count;
}


// ============================================================================
// PRIVATE FUNCTIONS
// ============================================================================

void DataBuffer::incrementReadIndex()
{
	_readIdx++;
	if (_readIdx == BUFFER_SIZE){
		_readIdx = 0;
	}
}

void DataBuffer::incrementWriteIndex()
{
	_writeIdx++;
	if (_writeIdx == BUFFER_SIZE){
		_writeIdx = 0;
	}
}
