import json

from src.config.TestRunEntry import TestRunEntry


class AutoTestConfig:

    def __init__(self,path):

        with open(path) as json_file:
            config = json.load(json_file)

            hostConfig = config['host']

            self.hostName = hostConfig['name']
            self.blancettPort = hostConfig['blancettPort']
            self.blancettBaudRate = hostConfig['blancettBaudRate']
            self.fluidMeterP1Port1 = hostConfig['fluidMeterP1Port1']
            self.fluidMeterP1BaudRate1 = hostConfig['fluidMeterP1BaudRate1']
            self.fluidMeterFPGAPortEnabled = hostConfig['fluidMeterFPGAPortEnabled']
            self.fluidMeterFPGAPort1 = hostConfig['fluidMeterFPGAPort1']
            self.fluidMeterFPGABaudRate1 = hostConfig['fluidMeterFPGABaudRate1']
            self.thermocouplePort = hostConfig['thermocouplePort']
            self.plcIPAddress = hostConfig['plcIPAddress']

            print('Loaded test config:')
            print('hostName: ' + self.hostName)
            print('blancettPort: ' + self.blancettPort)
            print('blancettBaudRate: ' + str(self.blancettBaudRate))
            print('fluidMeterP1Port1: ' + self.fluidMeterP1Port1)
            print('fluidMeterP1BaudRate1: ' + str(self.fluidMeterP1BaudRate1))
            print('fluidMeterFPGAPort1: ' + self.fluidMeterFPGAPort1)
            print('fluidMeterFPGAPortEnabled: ' + str(self.fluidMeterFPGAPortEnabled))
            print('fluidMeterFPGABaudRate1: ' + str(self.fluidMeterFPGABaudRate1))
            print('thermocouplePort: ' + self.thermocouplePort)
            print('plcIPAddress: ' + self.plcIPAddress)

            testConfig = config['test']

            self.testRunEntries = []

            for testRunEntry in testConfig['tests']:
                self.testRunEntries.append(TestRunEntry(testRunEntry))





