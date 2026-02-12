class FpgaDataBuffer:
    def __init__(self, name):
        self.name = name
        self.timestamp = []
        self.measurement_count = []
        self.phase_angle = []
        self.flow_gpm = []
        self.unscaledFlow = []
        self.uncorrectedFlow = []
        self.adjustedFlow = []
        self.signal_magnitude = []
        self.peak_index = []
        self.peak_value = []
        self.phase_bias_estimate = []
        self.zero_point_estimate = []

    def add_timestamp(self, timestamp):
        self.timestamp.append(timestamp)

    def add_phase_angle(self, phase_angle):
        self.phase_angle.append(phase_angle)

    def add_flow_gpm(self, flow_gpm):
        self.flow_gpm.append(flow_gpm)

    def add_unscaledFlow(self, unscaledFlow):
        self.unscaledFlow.append(unscaledFlow)

    def add_uncorrectedFlow(self, uncorrectedFlow):
        self.uncorrectedFlow.append(uncorrectedFlow)

    def add_adjustedFlow(self, adjustedFlow):
        self.adjustedFlow.append(adjustedFlow)

    def add_signal_magnitude(self, signal_magnitude):
        self.signal_magnitude.append(signal_magnitude)

    def add_peak_index(self, peak_index):
        self.peak_index.append(peak_index)

    def add_peak_value(self, peak_value):
        self.peak_value.append(peak_value)

    def add_phase_bias_estimate(self, phase_bias_estimate):
        self.phase_bias_estimate.append(phase_bias_estimate)

    def add_zero_point_estimate(self, zero_point_estimate):
        self.zero_point_estimate.append(zero_point_estimate)