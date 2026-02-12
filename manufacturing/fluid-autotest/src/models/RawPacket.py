class RawPacket:
    def __init__(self, header, bodyBytes, crc):
        self.header = header
        self.bodyBytes = bodyBytes
        self.crc = crc