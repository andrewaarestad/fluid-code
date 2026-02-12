class FlowProfileTimePointFunction:

    def __init__(self, flowProfileTimePointFunctionJson):

        self.type = flowProfileTimePointFunctionJson['type']
        self.startValue = float(flowProfileTimePointFunctionJson['startValue'])
        self.endValue = float(flowProfileTimePointFunctionJson['endValue'])
        self.totalDuration = float(flowProfileTimePointFunctionJson['totalDuration'])
        self.stepDuration = float(flowProfileTimePointFunctionJson['stepDuration'])