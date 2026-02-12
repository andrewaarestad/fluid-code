from src.models.FluidSerialDataSentence import FluidSerialDataSentence
from src.models.FluidSerialInfoSentence import FluidSerialInfoSentence


class P1DataBuffer:

    def __init__(self):

        self.dataSentences = []
        self.infoSentences = []
        self.allSentences = []

    def add(self, fluidSerialSentence):

        if type(fluidSerialSentence) is FluidSerialDataSentence:
            self.dataSentences.append(fluidSerialSentence)

        if type(fluidSerialSentence) is FluidSerialInfoSentence:
            self.infoSentences.append(fluidSerialSentence)

        self.allSentences.append(fluidSerialSentence)



