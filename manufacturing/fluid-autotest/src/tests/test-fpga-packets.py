
import serial

from interfaces.FluidPacketDecoder import FluidPacketDecoder

ser.close()
ser=serial.Serial('COM8',baudrate=57600, bytesize=8, parity='N', stopbits=1,xonxoff=0, timeout=1)

# buffer = ""
#
# start_str = "b'"
# end_str = " ' "

decoder = FluidPacketDecoder()

while True:
    line = ser.read()
    decoder.received(line)

