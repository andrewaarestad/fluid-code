import sys
import time

def current_milli_time():
    return int(round(time.time() * 1000))

def header():

    return "parsedAt,tag,version,freeMemory,particleId,rawTimestamp,timestamp,readingsVersion,rawFlowRate,outputFlowRate,accumulation,signalStrength,signalStrengthMetric,rawTemperature,outputTemperature,checksum"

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

        if len(parts) == 15:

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
            self.checksum = parts[14]

            self.rawSentence = sentence

        else:

            raise Exception("Unrecognized sentence: " + sentence + ', ' + str(len(parts)))

    def print(self):

        message = "{}: flow={}, SS={}, raw={}".format(self.tag, self.outputFlowRate, self.signalStrength,
                                                      self.rawSentence)
        print(message)

    def csv(self):

        return "{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}".format(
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
            self.outputTemperature,
            self.checksum
        )


if len(sys.argv) != 2:
    print('syntax: python fluid_parse.py [DATA FILE]')
    # print(sys.argv[1])
    exit(1)

file = sys.argv[1]

print('parsing file')

with open('output.csv', 'w') as output:

    output.write(header() + '\n')

    with open(file, 'rU') as fp:
        for line_terminated in fp:
            line = line_terminated.rstrip('\n').replace('*',',')
            print(line.replace('*',','))

            parts = line.replace('*',',').split(",")

            if parts[0] == "$PFLDDATA":

                data = FluidSerialDataSentence(line)

                print('parsed: ' + data.csv())

                # print(data.outputTemperature)

                output.write(data.csv() + '\n')