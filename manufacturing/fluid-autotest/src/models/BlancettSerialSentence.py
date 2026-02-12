from src.util.FluidUtil import current_milli_time


class BlancettSerialSentence:

    def __init__(self, sentence):
        """
        :param str sentence:
        """

        parts = sentence.replace('*',',').replace('\r\n','').split(",")

        self.created_at = current_milli_time()

        if len(parts) == 6:

            self.type = 0

            self.tag = parts[0]
            self.type = parts[1]
            self.timestamp = parts[2]
            self.flowRate = parts[3]
            self.accumulation = parts[4]

            self.rawSentence = sentence

        else:
            self.rawSentence = sentence
            self.type = 1



    def print(self):

        message = "Blancett {}: flow={}, accum={}, time={}".format(self.tag, self.flowRate, self.accumulation,
                                                                   self.timestamp)
        print(message)

    def csv(self):

        return "{},{},{},{},{},{}".format(
            self.created_at,
            self.tag,
            self.type,
            self.timestamp,
            self.flowRate,
            self.accumulation
        )