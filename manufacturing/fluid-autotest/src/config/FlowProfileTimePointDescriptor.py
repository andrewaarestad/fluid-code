from src.config.FlowProfileTimePointFunction import FlowProfileTimePointFunction
from src.config.FlowProfileTimePoint import FlowProfileTimePoint

import math


class FlowProfileTimePointDescriptor:

    def __init__(self, flowProfileTimePointJson):

        self.timestamp = float(flowProfileTimePointJson['t'])

        self.isFunction = flowProfileTimePointJson.get('function', None) is not None

        if self.isFunction:
            self.function = FlowProfileTimePointFunction(flowProfileTimePointJson['function'])
        else:
            self.flowRate = flowProfileTimePointJson['flowRate']


    def getTimePoints(self):

        if self.isFunction:

            if self.function.type == "linear":
                return self.buildLinearFunctionPoints()

            else:

                raise(SyntaxError("Unsupported function type: " + self.function.type))

        else:

            return [
                FlowProfileTimePoint(self.timestamp, self.flowRate)
            ]


    def buildLinearFunctionPoints(self):

        points = []

        currentValue = self.function.startValue
        currentTime = self.timestamp

        numSteps = math.ceil(self.function.totalDuration / self.function.stepDuration)
        valueStep = (self.function.endValue - self.function.startValue) / numSteps

        for ii in range(numSteps):

            points.append(FlowProfileTimePoint(currentTime, currentValue))

            currentValue += valueStep
            currentTime += self.function.stepDuration

        return points



