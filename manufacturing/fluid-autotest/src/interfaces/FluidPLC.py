
from pymodbus.client.sync import ModbusTcpClient as ModbusClient
from pymodbus.constants import Endian
from pymodbus.payload import BinaryPayloadBuilder

import logging

class FluidPLC:

    def __init__(self, ipAddress):
        print("Starting FluidPLC")

        self.ipAddress = ipAddress


    def setFlowRate(self, flowRate):
        logging.basicConfig()
        log = logging.getLogger()
        log.setLevel(logging.INFO)
        client = ModbusClient(self.ipAddress, port = 502)
        address = 10000 # Modbus starting IP address
        if client.connect():
            builder = BinaryPayloadBuilder(byteorder = Endian.Big, wordorder=Endian.Little)
            builder.add_32bit_float(flowRate)
            payload = builder.build()
            result = client.write_registers(address, payload, unit = 1, skip_encode=True)
            client.close()
