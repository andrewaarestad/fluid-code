import serial, threading

from src.formats.FluidSerialSentenceDecoder import FluidSerialSentenceDecoder
from src.formats.FluidPacketDecoder import FluidPacketDecoder
from src.buffers.P1DataBuffer import P1DataBuffer

class FluidMeter:

    def __init__(self, p1Port, p1Baud, fpgaPortEnabled, fpgaPort, fpgaBaud, outputDirectory):

        self.p1Port = p1Port
        self.p1Baud = p1Baud
        self.fpgaPortEnabled = fpgaPortEnabled
        self.fpgaPort = fpgaPort
        self.fpgaBaud = fpgaBaud
        self.outputDirectory = outputDirectory

        self.packetDecoder = FluidPacketDecoder(self.fpgaPacketDecoded)

        self.p1DataBuffer = P1DataBuffer()

    def connect(self):
        threading.Thread(target=self.p1Thread).start()

        if self.fpgaPortEnabled:
            threading.Thread(target=self.fpgaThread).start()

    def p1Thread(self):
        print("Opening connection to FluidMeter P1...")
        try:
            p1Serial = serial.Serial(self.p1Port, self.p1Baud)
        except:
            print("Warning, failed to open FLUID meter serial port: " + self.p1Port)
            return

        while True:
            line = str(p1Serial.readline())
            self.p1DataReceived(line[2:-1])

    def fpgaThread(self):
        print("Opening connection to FluidMeter FPGA...")
        try:
            fpgaSerial = serial.Serial(self.fpgaPort, self.fpgaBaud)
        except:
            print("Warning, failed to open FLUID meter FPGA port: " + self.fpgaPort)
            return

        while True:
            if fpgaSerial.in_waiting > 0:
                bytes = fpgaSerial.read(fpgaSerial.in_waiting)
                self.fpgaDataReceived(bytes[2:-1])

    def p1DataReceived(self, line):
        sentence = FluidSerialSentenceDecoder.decode(line)
        # sentence.print()
        with open(self.outputDirectory + '/p1.log', 'a+') as file:
            file.write(line + '\n')

        self.p1DataBuffer.add(sentence)

    def fpgaDataReceived(self, data):
        self.packetDecoder.received(data)
        with open(self.outputDirectory + '/fpga.log', 'ab+') as file:
            file.write(data)

    def fpgaPacketDecoded(self, packet):
        """
        :param FpgaPacket packet:
        """

        packet.print()