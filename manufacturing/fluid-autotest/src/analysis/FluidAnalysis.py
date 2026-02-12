import os
from src.analysis.FluidMatplots import FluidMatplots

class FluidAnalysis:

    def __init__(self, sectionName, testProfile, iterationIndex, p1DataBuffer, blancettDataBuffer, outputDirectory):

        self.sectionName = sectionName
        self.testProfile = testProfile
        self.iterationIndex = iterationIndex
        self.p1DataBuffer = p1DataBuffer
        self.blancettDataBuffer = blancettDataBuffer

        self.outputDirectory = '{}/{}_{}'.format(outputDirectory, self.sectionName, iterationIndex)
        if not os.path.exists(self.outputDirectory):
            os.makedirs(self.outputDirectory)



    def run(self):

        print("Running analysis in directory: {}".format(self.outputDirectory))



        with open(self.outputDirectory + '/combined.csv', 'w') as file:

            for line in self.p1DataBuffer.allSentences:
                file.write(line.csv() + '\n')
            for line in self.blancettDataBuffer.data:
                file.write(line.csv() + '\n')

        FluidMatplots.plot_timeseries(self.outputDirectory, self.sectionName, self.blancettDataBuffer, self.p1DataBuffer)

        FluidMatplots.plot_accuracy(self.outputDirectory, self.sectionName, self.blancettDataBuffer, self.p1DataBuffer)