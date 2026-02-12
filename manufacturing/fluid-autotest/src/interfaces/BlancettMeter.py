import threading, serial
from src.models.BlancettSerialSentence import BlancettSerialSentence
from src.buffers.BlancettDataBuffer import BlancettDataBuffer

class BlancettMeter:

    def __init__(self, port, baud, outputDirectory):

        self.port = port
        self.baud = baud
        self.outputDirectory = outputDirectory


        self.blancettDataBuffer = BlancettDataBuffer()

    def connect(self):
        threading.Thread(target=self.serialRxThread).start()

    def serialRxThread(self):
        print("Opening connection to Blancett...")
        serialPort = serial.Serial(self.port, self.baud)
        while True:
            line = str(serialPort.read_until())
            self.dataReceived(line[2:-1])

    def dataReceived(self, line):
        lineString = line
        # print("Blancett received: {}".format(lineString))
        sentence = BlancettSerialSentence(line)
        # sentence.print()
        with open(self.outputDirectory + '/blancett.log', 'a+') as file:
            file.write(lineString + '\n')

        self.blancettDataBuffer.add(sentence)