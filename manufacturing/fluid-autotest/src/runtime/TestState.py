import json
from src.util.FluidUtil import current_milli_time


class TestState:

    def __init__(self):

        self.testStartTime = current_milli_time()
        self.secondsElapsed = 0
        self.secondsIntoRun = 0
        self.currentRunStartTime = current_milli_time()
        self.fluidMeter1P1Connected = False
        self.fluidMeter1FPGAConnected = False
        self.blancettMeterConnected = False
        self.thermocoupleConnected = False

    def tick_1hz(self):
        self.secondsElapsed += 1
        self.secondsIntoRun += 1

    def startNewRun(self):
        self.secondsIntoRun = 0
        self.currentRunStartTime = current_milli_time()

    def toJSON(self):
        return json.dumps(self.__dict__)