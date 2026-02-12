import struct

class PacketHeader:
    def __init__(self, bytes):
        self.bytes = bytes
        self.sop = bytes[0]
        self.packetType = bytes[1]
        self.packetLength = struct.unpack("H", bytes[2:4])[0]
        self.sequence = bytes[4]
        self.reserved1 = bytes[5]
        self.headerLength = 6
        self.crcLength = 2
        self.expectedFullPacketLength = self.headerLength + self.packetLength + self.crcLength