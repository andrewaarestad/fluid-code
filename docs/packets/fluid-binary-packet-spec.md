# FLUID Binary Packet Specification

The FLUID Binary packet format is as follows:

## Packet Structure

Packets are composed of a header, followed by zero or more body bytes, and 2-byte CRC.

All multi-byte data type values are filled little endian.

### Packet Header

| Byte #   | Data Type    | Description                    |
-----------|--------------|---------------------------------
| 0        | uint8        | Start Of Packet (0x8B)         |
| 1-2      | uint16       | Packet Type                    |
| 3-4      | uint16       | Packet Body Length (# bytes)   |
| 5        | uint8        | Sequency Identifier            |
| 6        | uint8        | Flags  Word                    |
| 7        | uint8        | reserved                       |
| 8        | uint8        | reserved                       |
| 9        | uint8        | reserved                       |

#### Flags Word Bit Definitions

| Bit #   | Definition                                                |
|---------|-----------------------------------------------------------|
| 0       | 0 = CMD, 1 = RESPONSE                                     |
| 1       | if CMD, 0 = ACK/NACK requested, 1 = no response necessary |
| 2       | if RESPONSE, 1 = ACK, 0 = NACK                            |
| 3       | if NACK, 1 = CRC Bad, 0 = CRC good                        |
| 4       | if NACK, 1 = App rejected, 0 = App accepted               |
| 5       | reserved                                                  |
| 6       | reserved                                                  |
| 7       | reserved                                                  |

## Packet Types

1. Single Meter Readings
2. Extended Single Meter Readings
3. Bootloader SREC Line
4. Bootloader Heartbeat Packet
5. FPGA 1 Hz Data
6. FPGA Raw Data


## Packet Type 1: Single Meter Readings

* Sender: P1
* Description: Used to drive the real time display in mobile app. Contains minimum set of 1 Hz measurements.

| Byte #   | Data Type     | Description              |
-----------|---------------|---------------------------
| 0-7      | uint64        | timestamp                |
| 8-11     | real32        | flow rate * 1000         |
| 12-15    | int32         | accumulation since boot  |
| 16-17    | uint16        | temperature              |
| 18       | uint8         | signal strength metric   |


## Packet Type 2: Extended Single Meter Readings

* Sender: P1
* Description: 1 Hz P1 measurements, extended to contain extra items for debugging.

| Byte #   | Data Type     | Description              |
-----------|---------------|---------------------------
| 0-7      | uint64        | timestamp                |
| 8-11     | real32        | flow rate * 1000         |
| 12-15    | int32         | accumulation since boot  |
| 16-17    | uint16        | temperature              |
| 18       | uint8         | signal strength metric   |
| 19-22    | real32        | raw flow rate            |
| 23-24    | uint16        | raw temperature          |
| 25-28    | uint32        | signal strength          |


## Packet Type 3: Bootloader SREC Lines

* Sender: P1
* Description: Contains 1 or more SREC lines to be used for booting the FPGA microblaze application.

| Byte #    | Data Type   | Description                         |
|-----------|-------------|-------------------------------------|
| 0-1       | uint16      | Number of Lines                     |
| 2         | uint8       | Bytes per line                      |
| 3-X       | uint8[]     | SREC lines                          |


## Packet Type 4: Bootloader Heartbeat Packet

* Sender: FPGA
* Description: Packet sent by bootloader when it has finished starting up and is waiting for SREC packets.

| Byte #    | Data Type   | Description                         |
|-----------|-------------|-------------------------------------|
| 0-1       | uint16      | FPGA Image Version                  |
| 2-3       | uint16      | FPGA Bootloader Version             |




## Packet Type 5: FPGA 1 Hz Debug Data

* Sender: FPGA
* Description: 1 Hz debug data from the microblaze

| Byte #   | Data Type     | Description                  |
-----------|---------------|-------------------------------
| 0-7      | uint64        | timestamp                    |
| 8-9      | uint16        | measurement count            |
| 10-13    | real32        | phase angle                  |
| 14-17    | real32        | flow gpm                     |
| 18-21    | real32        | unscaled flow                |
| 22-25    | real32        | uncorrectedFlow              |
| 26-29    | real32        | adjustedFlow                 |
| 30-33    | uint32        | signal_magnitude             |
| 34-37    | uint32        | peak_index                   |
| 38-41    | uint32        | peak_value                   |
| 42-45    | real32        | phase_bias_estimate          |
| 46-49    | real32        | zero_point_estimate          |
| 50-53    | uint32        | sample_accumulated_value     |



## Packet Type 6: FPGA Raw Data

* Sender: FPGA
* Description: Contains the received analog waveforms over a configurable window

| Byte #   | Data Type     | Description                  |
-----------|---------------|-------------------------------
| 0-7      | uint64        | timestamp                    |
| 8-9      | uint16        | start_index                  |
| 10-11    | uint16        | upstream_data_count          |
| 12-13    | uint16        | downstream_data_count        |
| 14       | uint8         | data size (# bytes / sample) |
| 15       | uint8         | reserved                     |
| 16-X     | configurable  | upstream data                |
| X-Y      | configurable  | downstream data              |



## Packet Type 7: FPGA 1 Hz Measurement Data

* Sender: FPGA
* Description: Contains measurements, designed to always be on.


| Byte #   | Data Type     | Description                  |
-----------|---------------|-------------------------------
| 0-7      | uint64        | timestamp                    |
| 8-11     | int32         | accumulation                 |
| 12-15    | real32        | flow_gpm                     |
| 16-19    | uint32        | signal_strength              |
| 20-23    | real32        | temperature (C)              |


## CRC
                                      16   12   5
 This is the CCITT CRC 16 polynomial X  + X  + X  + 1.
 This works out to be 0x1021, but the way the algorithm works
 lets us use 0x8408 (the reverse of the bit pattern).  The high
 bit is always assumed to be set, thus we only use 16 bits to
 represent the 17 bit value.
