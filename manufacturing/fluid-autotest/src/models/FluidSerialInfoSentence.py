from src.util.FluidUtil import current_milli_time


class FluidSerialInfoSentence:


    def __init__(self, sentence):
        """
        :param string sentence:
        """

        self.created_at = current_milli_time()

        self.parts = sentence.replace('*','.').split(",")
        self.rawSentence = sentence


    def print(self):
        message = "INFO: {}".format(self.rawSentence)
        print(message)

    def csv(self):
        return "{},{}".format(
            self.created_at,
            self.parts
        )

