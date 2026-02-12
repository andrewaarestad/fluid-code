import datetime, os, time
from src.interfaces.FluidMeter import FluidMeter
from src.config.AutoTestConfig import AutoTestConfig
from src.config.FlowProfile import FlowProfile
from src.config.FlowProfileLibrary import FlowProfileLibrary
from src.interfaces.FluidPLC import FluidPLC
from src.config.FlowProfileTimePoint import FlowProfileTimePoint
from src.interfaces.BlancettMeter import BlancettMeter

from src.runtime.FluidWebsocketServer import FluidWebsocketServer
from src.runtime.TestState import TestState
from src.util.RepeatedTimer import RepeatedTimer
from src.util.FluidUtil import current_milli_time
from time import sleep
from src.analysis.FluidAnalysis import FluidAnalysis

class TestRunner:

    def __init__(self, config):
        """
        :param AutoTestConfig config:
        """

        self.state = TestState()
        self.outputFilePath = self.createOutputFolder()

        self.config = config


        self.fluidMeter = FluidMeter(
            self.config.fluidMeterP1Port1,
            self.config.fluidMeterP1BaudRate1,
            self.config.fluidMeterFPGAPortEnabled,
            self.config.fluidMeterFPGAPort1,
            self.config.fluidMeterFPGABaudRate1,
            self.outputFilePath)

        self.blancett = BlancettMeter(self.config.blancettPort, self.config.blancettBaudRate, self.outputFilePath)

        self.library = FlowProfileLibrary()

        self.plc = FluidPLC(self.config.plcIPAddress)

        self.timer_1hz = RepeatedTimer(1, self.tick_1hz)

    def createOutputFolder(self):

        outputFilePath = './data/Test_Runs/' + datetime.datetime.now().strftime("%Y-%m-%dT%H.%M")

        if not os.path.exists(outputFilePath):
            os.makedirs(outputFilePath)

        return outputFilePath


    def run(self):

        FluidWebsocketServer.start()
        self.fluidMeter.connect()
        self.blancett.connect()

        for testRunEntry in self.config.testRunEntries:

            print("Executing test {} for {} iterations.".format(testRunEntry.name, testRunEntry.iterations))

            test = self.library.tests[testRunEntry.name]

            if test is None:
                raise ValueError("Failed to load test with name " + testRunEntry.name + " from test library.")

            for iterationIndex in range(testRunEntry.iterations):

                print("Test iteration {}".format(iterationIndex))

                self.executeTestRunEntryIteration(testRunEntry.name, test, iterationIndex)



    def executeTestRunEntryIteration(self, name, testProfile, iterationIndex):
        """
        :param str name:
        :param FlowProfile testProfile:
        :return:
        """

        print("Executing test section: " + name + " (" + testProfile.description + ")")

        self.state.startNewRun()
        self.executeTestSection(testProfile)
        self.analyzeTestSection(name, testProfile, iterationIndex)


    def executeTestSection(self, testProfile):
        for currentIndex in range(len(testProfile.timeSeries)):
            nextTimePoint = testProfile.timeSeries[currentIndex]
            while self.state.secondsIntoRun < nextTimePoint.timestamp:
                sleep(0.1)

            self.applyTimeSeriesPoint(nextTimePoint)


    def analyzeTestSection(self, name, testProfile, iterationIndex):

        analysis = FluidAnalysis(name, testProfile, iterationIndex, self.fluidMeter.p1DataBuffer, self.blancett.blancettDataBuffer, self.outputFilePath)

        analysis.run()



    def tick_1hz(self):
        self.state.tick_1hz()
        FluidWebsocketServer.sendState(self.state.toJSON())


    def applyTimeSeriesPoint(self, timeSeriesPoint):
        """

        :param FlowProfileTimePoint timeSeriesPoint:
        :return:
        """

        print("Setting flow rate: " + str(timeSeriesPoint.flowRate))

        self.plc.setFlowRate(timeSeriesPoint.flowRate)







