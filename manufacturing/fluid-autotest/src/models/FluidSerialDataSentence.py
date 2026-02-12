from src.util.FluidUtil import current_milli_time



class FluidSerialDataSentence:

    @classmethod
    def build(cls, flowRate, signalStrength):

        return FluidSerialDataSentence("$PFLDDATA,1,1,1,1,1,1,{},1,1,{},1,1,1*FF".format(flowRate, signalStrength))



    def __init__(self, sentence):
        """
        :param string sentence:
        """

        self.created_at = current_milli_time()

        parts = sentence.replace('*','.').split(",")

        if len(parts) == 14:

            self.tag = parts[0]
            self.version = parts[1]
            self.freeMemory = parts[2]
            self.particleID = parts[3]
            self.rawTimestamp = parts[4]
            self.timestamp = parts[5]
            self.readingsVersion = parts[6]
            self.rawFlowRate = parts[7]
            self.outputFlowRate = parts[8]
            self.accumulation = parts[9]
            self.signalStrength = parts[10]
            self.signalStrengthMetric = parts[11]
            self.rawTemperature = parts[12]
            self.outputTemperature = parts[13]

            self.rawSentence = sentence


        else:

            raise Exception("Unrecognized senetence: " + sentence)



    def print(self):

        message = "{}: flow={}, SS={}, raw={}".format(self.tag, self.outputFlowRate, self.signalStrength,
                                                      self.rawSentence)
        print(message)


    def csv(self):

        return "{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}".format(
            self.created_at,
            self.tag,
            self.version,
            self.freeMemory,
            self.particleID,
            self.rawTimestamp,
            self.timestamp,
            self.readingsVersion,
            self.rawFlowRate,
            self.outputFlowRate,
            self.accumulation,
            self.signalStrength,
            self.signalStrengthMetric,
            self.rawTemperature,
            self.outputTemperature
        )

