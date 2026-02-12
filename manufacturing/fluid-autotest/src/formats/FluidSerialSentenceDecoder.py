from src.models.FluidSerialDataSentence import FluidSerialDataSentence
from src.models.FluidSerialInfoSentence import FluidSerialInfoSentence


class FluidSerialSentenceDecoder:

    @staticmethod
    def decode(sentenceString):


        parts = sentenceString.replace('*','.').split(",")

        if parts[0] == "$PFLDDATA":

            return FluidSerialDataSentence(sentenceString)

        elif parts[0] == "$PFLDINFO":

            return FluidSerialInfoSentence(sentenceString)
