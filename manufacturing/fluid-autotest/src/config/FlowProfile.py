from src.config.FlowProfileTimePointDescriptor import FlowProfileTimePointDescriptor


class FlowProfile:

    def __init__(self, flowProfileJson):

        self.description = flowProfileJson['description']
        self.timeSeries = []

        for item in flowProfileJson['timeseries']:

            timePoint = FlowProfileTimePointDescriptor(item)

            self.timeSeries.extend(timePoint.getTimePoints())
