#include "FpgaSpiInterface.h"

#include "byte_parsing.h"
#include "fluid_board.h"
#include "FluidLogging.h"
//#include "FlashOperations.h"
#include "DebugInstrumentation.h"
#include "LedController.h"
#include "application.h"

/**
 * | Address | Value             |
|---------+-------------------|
|       0 | Control           |
|       1 | timestamp[7:0]    |
|       2 | timestamp[15:8]   |
|       3 | timestamp[23:16]  |
|       4 | timestamp[31:24]  |
|       5 | timestamp[39:32]  |
|       6 | flowrate[7:0]     |
|       7 | flowrate[15:8]    |
|       8 | flowrate[23:16]   |
|       9 | flowrate[31:24]   |
|      10 | total_flow[7:0]   |
|      11 | total_flow[15:8]  |
|      12 | total_flow[23:16] |
|      13 | total_flow[31:24] |
|      14 | total_Flow[39:32] |
|      15 | temperature[7:0]  |
|      16 | temperature[15:8] |
|      17 | magnitude[7:0]    |
|      18 | magnitude[15:8]   |
|      19 | magnitude[23:16]  |
|      20 | magnitude[31:24]  |
|      21 | magnitude[39:32]  |
|      22 | magnitude[47:40]  |
|      23 | magnitude[55:48]  |
|      24 | magnitude[63:56]  |

 */

//#define SPI_VERBOSE

//int spi_read_reg8(byte regNumber);
//int spi_write_reg8(byte regNumber, byte value);
void spi_init();
void spi_end();
void boot_spi_init();
void boot_spi_end();
void spi_read_bytes(uint8_t *bytes, int count, int startAddress);
void spi_write_bytes(uint8_t *bytes, int count, int startAddress);

void enableSPI();
void disableSPI();
uint8_t sendByte(uint8_t data);


uint64_t _lastReadMillis = 0;
bool _isFirstRead;
double _timeOffset;

// =============================================================================
// PUBLIC FUNCTIONS
// =============================================================================


void FpgaSpiInterface::connect()
{
	_isFirstRead = true;
	_timeOffset = 0;

	spi_init();
	verifyConnectivity();
}

void FpgaSpiInterface::read(meter_readings_t *readings)
{

	if (!isTimeSynced()){
		LOG_INFO("METER,Time not yet synced");
	} else {

		//Serial.println("Reading meter values...");


		verifyConnectivity();

		latchMeasurements();

		uint8_t bytes[25];
		spi_read_bytes(bytes,25,0);

		readings->p1_read_timestamp = Time.now();

		readings->raw_timestamp = parseTimestamp(&bytes[1]);
		readings->raw_flow_rate = parseFlowRate(&bytes[6]);
		readings->accumulation = parseAccumulation(&bytes[10]);
		readings->raw_temperature = parseTemperature(&bytes[15]);
		readings->version = parseVersion(&bytes[24]);
		readings->signal_strength = parseSignalStrength(&bytes[17]);

		resumeMeasurements();

		FpgaSpiInterface::postProcess(readings);

		DebugInstrumentation::instrumentMeasurements(readings);


	}

	_lastReadMillis = millis();
	_isFirstRead = false;

}

bool FpgaSpiInterface::isTimeSynced()
{
	return _timeOffset != 0;
}

void FpgaSpiInterface::syncTime()
{
	verifyConnectivity();

	latchMeasurements();

	uint8_t bytes[5];
	spi_read_bytes(bytes,5,1);

	int now = Time.now();

	resumeMeasurements();

	float meterTimestamp = parseTimestamp(&bytes[0]);

	_timeOffset = now - meterTimestamp;

	LOG_INFO("METER,TimeOffset,%i", _timeOffset);

}

void FpgaSpiInterface::connectBootSpi()
{
	boot_spi_init();
}

void FpgaSpiInterface::disconnectBootSpi()
{
	boot_spi_end();
}

void FpgaSpiInterface::transferBootByte(uint8_t bootByte)
{
	FPGA_BOOT_SPI.transfer(bootByte);
}


//#define FLASH_BOOT_TRANSFER_BLOCK_SIZE 256
//
//void FpgaSpiInterface::transferBootImage(stored_fpga_image_info_t *firmwareImage)
//{
//	uint32_t bytesWritten = 0;
//	uint8_t buffer[FLASH_BOOT_TRANSFER_BLOCK_SIZE];
//	int currentBlockSize;
//	int ii;
//
//
//	boot_spi_init();
//
//	unsigned long startTime = millis();
//
//	while (bytesWritten < firmwareImage->imageData.numBytes){
//
//		currentBlockSize = firmwareImage->imageData.numBytes - bytesWritten;
//		if (currentBlockSize > FLASH_BOOT_TRANSFER_BLOCK_SIZE){
//			currentBlockSize = FLASH_BOOT_TRANSFER_BLOCK_SIZE;
//		}
//
//		FlashOperations::loadBootImageBlock(firmwareImage->imageData.address + bytesWritten, currentBlockSize, buffer);
//
//
//		for (ii=0; ii<currentBlockSize; ii++){
//			FPGA_BOOT_SPI.transfer(buffer[ii]);
//		}
//
//		bytesWritten += currentBlockSize;
//
////		Serial.printlnf("Transferred %i / %i bytes to FPGA: %.02f%%", bytesWritten, firmwareImage->size, ((float)bytesWritten * 100 / firmwareImage->size));
//
//	}
//
//	boot_spi_end();
//
//
//	unsigned long stopTime = millis();
//	float elapsed = (float)(stopTime - startTime) / 1000.0;
//
//	float bps = (float)firmwareImage->imageData.numBytes / elapsed;
//	float kbps = bps / 1024;
//
//	LOG_INFO("BOOT,Transferred,%i,bytes,%f,sec,%f,KB/s", firmwareImage->imageData.numBytes, elapsed, kbps);
//
////	spi_end();
//
//
//}


// =============================================================================
// PRIVATE FUNCTIONS
// =============================================================================

void FpgaSpiInterface::postProcess(meter_readings_t *readings)
{
	readings->output_flow_rate = readings->raw_flow_rate;
	readings->output_temperature = readings->raw_temperature;

	if (readings->signal_strength < 5000) {
		readings->signal_strength_metric = 0;
	} else if (readings->signal_strength < 10000) {
		readings->signal_strength_metric = 1;
	} else if (readings->signal_strength < 15000) {
		readings->signal_strength_metric = 2;
	} else if (readings->signal_strength < 20000) {
		readings->signal_strength_metric = 3;
	} else if (readings->signal_strength < 25000) {
		readings->signal_strength_metric = 4;
	} else {
		readings->signal_strength_metric = 5;
	}

	readings->timestamp = readings->raw_timestamp + _timeOffset;
}



void FpgaSpiInterface::verifyConnectivity()
{
	bool connection_verified = true;

	uint8_t result = 0;

	uint8_t bytes = 0xAC;

	spi_write_bytes(&bytes, 1, 0x00);
	spi_read_bytes(&result, 1, 0x00);

	if (result != 0xAC){
		LedController::ledDebugCode(DebugCodeYellow,1,DurationMedium);
		connection_verified = false;
		LOG_ERROR("METER,SPI error,Didn't get AC back: %i", result);

	}

	if (connection_verified) {
//		Serial.println("Meter connection verified.");
	} else {
		LOG_ERROR("Meter connection not responding!");
	}
}

void FpgaSpiInterface::latchMeasurements()
{
	uint8_t bytes[1] = {0};
	spi_write_bytes(bytes, 1, 0x01);
}

void FpgaSpiInterface::resumeMeasurements()
{
	uint8_t bytes[1] = {1};
	spi_write_bytes(bytes, 1, 0x00);
}

float FpgaSpiInterface::parseTimestamp(uint8_t *bytes)
{
	uint64_t value = makeUint64(0, 0, 0, bytes[4], bytes[3], bytes[2], bytes[1], bytes[0]);
	return ((float)value) / 0x10000;
}

float FpgaSpiInterface::parseFlowRate(uint8_t *bytes)
{
	int32_t value = makeInt32(bytes[3], bytes[2], bytes[1], bytes[0]);
	return ((double)value) / (0x100);
}

uint16_t FpgaSpiInterface::parseTemperature(uint8_t *bytes)
{
	uint16_t value = makeUint16(bytes[1], bytes[0]);
	return value;
}

uint8_t FpgaSpiInterface::parseVersion(uint8_t *bytes)
{
	uint8_t value = bytes[0];
	//Serial.printlnf("Parsed version: %i", value);
	return value;
}

uint64_t FpgaSpiInterface::parseAccumulation(uint8_t *bytes)
{
	uint64_t value = makeUint64(0, 0, 0, bytes[4], bytes[3], bytes[2], bytes[1], bytes[0]);
//	Serial.printlnf("\nParsed accumulation: %x %x %x %x %x = %x", bytes[4], bytes[3], bytes[2], bytes[1], bytes[0], value);
//	value = value >> 8;
//	Serial.printlnf("Scaled accumulation: %x", value);
	return value;
}

uint64_t FpgaSpiInterface::parseSignalStrength(uint8_t *bytes)
{
	uint64_t value = makeUint64(0, bytes[6], bytes[5], bytes[4], bytes[3], bytes[2], bytes[1], bytes[0]);
	return value;
}


void boot_spi_init()
{
	// use PIN_FPGA_SPI_SS as ss since we don't want to use the normal SPI1 SS pin, we control boot via PROGB etc.
	FPGA_BOOT_SPI.begin(SPI_MODE_MASTER, PIN_PROG_B);
	delay(100);

	FPGA_BOOT_SPI.setClockSpeed(32, MHZ);

	// USE SPI MODE 0
	// https://en.wikipedia.org/wiki/Serial_Peripheral_Interface_Bus#Mode_numbers
	FPGA_BOOT_SPI.setDataMode(SPI_MODE0);
}

void boot_spi_end()
{
	FPGA_BOOT_SPI.end();
}

//void spi_init()
//{
//	LOG_INFO("FpgaSpiInterface,spi_init()");
//	FPGA_SPI.begin(SPI_MODE_MASTER, PIN_FPGA_SPI_SS);
//	delay(100);
//	//FPGA_SPI.setBitOrder(MSBFIRST);
//	//FPGA_SPI.setClockDivider(SPI_CLOCK_DIV64);  // Want about 1 MHz
//
//	FPGA_SPI.setClockSpeed(1, MHZ);
//
//	// USE SPI MODE 0
//	// https://en.wikipedia.org/wiki/Serial_Peripheral_Interface_Bus#Mode_numbers
//	FPGA_SPI.setDataMode(SPI_MODE0);
//}
//
//void spi_end()
//{
//	LOG_INFO("FpgaSpiInterface,spi_end()");
//	FPGA_SPI.end();
//}

//void enableSPI()
//{
//	digitalWrite(PIN_FPGA_SPI_SS,LOW);
//}
//
//void disableSPI()
//{
//	digitalWrite(PIN_FPGA_SPI_SS,HIGH);
//}
//
//uint8_t sendByte(uint8_t data)
//{
//	return FPGA_SPI.transfer(data);
//}

//void spi_read_bytes(uint8_t *bytes, int count, int startAddress)
//{
//
//#ifdef SPI_VERBOSE
//	Serial.print("Reading ");
//	Serial.print(count);
//	Serial.print(" bytes starting at address 0x");
//	Serial.print(startAddress,HEX);
//	Serial.print(" (");
//	Serial.print(startAddress,DEC);
//	Serial.print("d)");
//	Serial.println(":");
//#endif
//
//	for (int ii=0; ii<count; ii++){
//		enableSPI();
//		sendByte(startAddress + ii);
//		bytes[ii] = sendByte(0);
//
//#ifdef SPI_VERBOSE
//		Serial.print(" - addr: ");
//		Serial.print((startAddress + ii),HEX);
//		Serial.print(" => ");
//		Serial.println(bytes[ii],HEX);
//#endif
//
//		disableSPI();
//	}
//}
//
//void spi_write_bytes(uint8_t *bytes, int count, int startAddress)
//{
//	byte address = 0x80 | startAddress;
//
//#ifdef SPI_VERBOSE
//	Serial.print("Writing ");
//	Serial.print(count);
//	Serial.print(" bytes starting at address 0x");
//	Serial.print(address,HEX);
//	Serial.print(" (");
//	Serial.print(address,DEC);
//	Serial.print("d)");
//	Serial.println(":");
//#endif
//
//	for (int ii=0; ii<count; ii++){
//
//		enableSPI();
//
//		sendByte(address + ii);
//		sendByte(bytes[ii]);
//
//#ifdef SPI_VERBOSE
//		Serial.print(" - addr: ");
//		Serial.print((address + ii),HEX);
//		Serial.print(" => ");
//		Serial.println(bytes[ii],HEX);
//#endif
//
//		disableSPI();
//
//	}
//
//}
