

import struct

from src.models.RawPacket import RawPacket
from src.models.PacketHeader import PacketHeader
from src.models.FpgaPacket import FpgaPacket

PACKET_TYPE_FPGA_DATA = 5
MINIMUM_PACKET_SIZE = 8
PACKET_SOP = 0x8B

class FluidPacketDecoder:
    # buffer = bytearray()  # buffer should be type uint8 bit
    buffer = b''
    debug = False

    def __init__(self, packetDecodedCallback):
        self.packetDecodedCallback = packetDecodedCallback


    def received(self, bytes):
        self.buffer += bytes
        self.__searchBufferForPackets()

    def __searchBufferForPackets(self):
        discardedBytes = 0
        while len(self.buffer) > 0 and self.buffer[0] != PACKET_SOP:
            discardedBytes += 1
            self.buffer = self.buffer[1:]
        if self.debug and discardedBytes > 0:
            print("Discarded {} bytes looking for SOP".format(discardedBytes))

        if self.debug:
            print("Searching buffer for packet with {} bytes".format(len(self.buffer)))
        packet = self.__extractRawPacket()

        if packet != None:
            if (self.debug):
                print("Extracted packet: " + str(packet))
                print("Removing {} bytes from buffer, {} remain".format(packet.header.expectedFullPacketLength, len(self.buffer) - packet.header.expectedFullPacketLength))

            self.buffer = self.buffer[packet.header.expectedFullPacketLength:]
            self.__decodeRawPacket(packet)
            if len(self.buffer) >= MINIMUM_PACKET_SIZE:
                self.__searchBufferForPackets()
        else:
            if self.debug:
                print("no packet yet")

    def __extractRawPacket(self):
        if (len(self.buffer) < MINIMUM_PACKET_SIZE):
            if self.debug:
                print("buffer too small")
            return None
        else:
            if self.debug:
                print("There were enough bytes for a packet, trying to decode one")
            header = self.__parseHeader(self.buffer)
            if header != None:
                if (len(self.buffer) < header.expectedFullPacketLength):
                    return None
                else:
                    if self.debug:
                        print("packet length: {}".format(header.packetLength))
                    bodyBytes = self.buffer[header.headerLength : header.headerLength + header.packetLength]
                    crcBytes = self.buffer[header.headerLength + header.packetLength : header.expectedFullPacketLength]
                    crc = struct.unpack("H", crcBytes)[0]
                    packet = RawPacket(header, bodyBytes, crc)
                    return packet
            else:
                if self.debug:
                    print("Packet was invalid, discard a byte and continue...")
                self.buffer = self.buffer[1:]
                return None

    def __parseHeader(self, buffer):
        if buffer[1] == PACKET_TYPE_FPGA_DATA:
            return PacketHeader(buffer)
        else:
            print("unrecognized packet header: {} {}".format(buffer[0], buffer[1]))
            return None

    def __decodeRawPacket(self, rawPacket):
        parsedPacket = None
        if rawPacket.header.packetType == PACKET_TYPE_FPGA_DATA:
            parsedPacket = FpgaPacket(rawPacket)
        else:
            if (self.debug):
                print("Warning, unhandled packet type: \(packet.header.packetType)")

        if parsedPacket != None:
            self.packetDecodedCallback(parsedPacket)
