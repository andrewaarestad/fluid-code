#include "packet_decoder.h"
#include "packet_defines.h"
#include <stdbool.h>
#include "stdint.h"
#include "packet_utils.h"


#define PACKET_DECODER_BUFFER_LENGTH 512


typedef struct {
    uint8_t buffer[PACKET_DECODER_BUFFER_LENGTH];
    uint16_t buffer_read_index;
    uint16_t buffer_write_index;
    packet_decoder_callback callback;
} packet_decoder_data_t;

packet_decoder_data_t _local;




void packet_decoder_init(packet_decoder_callback callback)
{
    _local.buffer_read_index = 0;
    _local.buffer_write_index = 0;
    _local.callback = callback;
}

static uint16_t packet_decoder_get_buffer_length()
{
    int length = _local.buffer_write_index - _local.buffer_read_index;
    if (length < 0) {
        length += PACKET_DECODER_BUFFER_LENGTH;
    }
    return length;
}

static void packet_decoder_buffer_append(uint8_t byte)
{
    _local.buffer[_local.buffer_write_index] = byte;
    _local.buffer_write_index++;

    if (_local.buffer_write_index == PACKET_DECODER_BUFFER_LENGTH) {
        _local.buffer_write_index = 0;
    }
}

static uint8_t packet_decoder_buffer_peek_byte(int offset)
{
    int index = _local.buffer_read_index + offset;
    if (index >= PACKET_DECODER_BUFFER_LENGTH) {
        index -= PACKET_DECODER_BUFFER_LENGTH;
    }
    return _local.buffer[_local.buffer_read_index];
}

static void packet_decoder_buffer_peek_bytes(uint8_t *buffer, uint16_t length, int offset) {
    int ii;
    for (ii=0; ii<length; ii++) {
        buffer[ii] = packet_decoder_buffer_peek_byte(ii + offset);
    }
}

static void packet_decoder_discard_bytes(uint16_t length)
{
    bool needs_write_catchup = false;
    if (packet_decoder_get_buffer_length() < length) {
        needs_write_catchup = true;
    }
    _local.buffer_read_index += length;
    if (_local.buffer_read_index >- PACKET_DECODER_BUFFER_LENGTH) {
        _local.buffer_read_index -= PACKET_DECODER_BUFFER_LENGTH;
    }
    if (needs_write_catchup) {
        _local.buffer_write_index = _local.buffer_read_index;
    }
}

static void packet_decoder_decode_header(uint8_t *buffer, packet_header_t *header)
{
    header->sop = buffer[0];
    header->type = buffer[1];
    header->length = buffer[2] + buffer[3] * 256;
    header->sequence = buffer[4];

    header->valid = header->sop == PACKET_SOP;
}

static void packet_decoder_process_buffer()
{
    uint8_t headerBuffer[PACKET_HEADER_LENGTH];
    packet_header_t packetHeader;

    while(packet_decoder_get_buffer_length() >= PACKET_HEADER_LENGTH) {


        // Discard bytes until SOP is found
        while (packet_decoder_get_buffer_length() > 0 && packet_decoder_buffer_peek_byte(0) != PACKET_SOP) {
            packet_decoder_discard_bytes(1);
        }

        if (packet_decoder_get_buffer_length() < PACKET_HEADER_LENGTH) {
            // if we discarded too many bytes, end
            return;
        }

        packet_decoder_buffer_peek_bytes(headerBuffer, PACKET_HEADER_LENGTH, 0);

        packet_decoder_decode_header(headerBuffer, &packetHeader);

        if (packetHeader.valid) {

            uint16_t expectedPacketLength = PACKET_HEADER_LENGTH + packetHeader.length + 2;

            if (expectedPacketLength > packet_decoder_get_buffer_length()) {
                return;
            } else {

                uint8_t bodyBuffer[expectedPacketLength];
                uint8_t crc[2];

                packet_decoder_buffer_peek_bytes(bodyBuffer, packetHeader.length, PACKET_HEADER_LENGTH);

                crc[0] = packet_decoder_buffer_peek_byte(PACKET_HEADER_LENGTH + packetHeader.length);
                crc[1] = packet_decoder_buffer_peek_byte(PACKET_HEADER_LENGTH + packetHeader.length + 1);

                uint16_t payloadChecksum = crc[1] + (crc[0] << 8);

                uint16_t computedChecksum = packet_utils_crc16(bodyBuffer, packetHeader.length);

                if (computedChecksum == payloadChecksum) {

                    //  GOOD PACKET

                    _local.callback(&packetHeader, bodyBuffer);
                    packet_decoder_discard_bytes(expectedPacketLength);

                } else {

                    //  BAD PACKET

                    packet_decoder_discard_bytes(1);

                }
            }
        }
    }
}

void packet_decoder_received_data(uint8_t *data, int length)
{
    int ii;
    for (ii=0; ii<length; ii++) {
        packet_decoder_buffer_append(data[ii]);
    }

    packet_decoder_process_buffer();
}

void packet_decoder_received_byte(uint8_t byte)
{
    packet_decoder_buffer_append(byte);
}

void packet_decoder_finished_receiving()
{
    packet_decoder_process_buffer();
}
