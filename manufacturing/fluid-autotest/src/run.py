
import sys; print('Python %s on %s' % (sys.version, sys.platform))
sys.path.extend(['C:\\Users\\spicy\\FLUID\\PythonScripts\\fluid-autotest', 'C:/Users/spicy/FLUID/PythonScripts/fluid-autotest'])


from src.config.AutoTestConfig import AutoTestConfig
from src.runtime.TestRunner import TestRunner
from src.interfaces.SerialPortInspector import SerialPortInspector

print("Available serial ports:")
SerialPortInspector.instrumentAvailablePorts()


config = AutoTestConfig("./config/config.json")

runner = TestRunner(config)

runner.run()

