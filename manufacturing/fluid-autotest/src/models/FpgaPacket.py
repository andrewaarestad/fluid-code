import struct

class FpgaPacket:
    formatString = "<QHfffffqLLffq"
    def __init__(self, rawPacket):
        """
        :param RawPacket rawPacket:
        """
        self.rawPacket = rawPacket
        self.unpackedTuple = struct.unpack(self.formatString, self.rawPacket.bodyBytes)
        self.timestamp = self.unpackedTuple[0]
        self.measurement_count = self.unpackedTuple[1]
        self.phase_angle = self.unpackedTuple[2]
        self.flow_gpm = self.unpackedTuple[3]
        self.unscaledFlow = self.unpackedTuple[4]
        self.uncorrectedFlow = self.unpackedTuple[5]
        self.adjustedFlow = self.unpackedTuple[6]
        self.signal_magnitude = self.unpackedTuple[7]
        self.peak_index = self.unpackedTuple[8]
        self.peak_value = self.unpackedTuple[9]
        self.phase_bias_estimate = self.unpackedTuple[10]
        self.zero_point_estimate = self.unpackedTuple[11]

    def print(self):

        print("FPGA data packet: t={}, flow={}, SS={}".format(self.timestamp, self.flow_gpm, self.signal_magnitude))