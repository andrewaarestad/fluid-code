
/*
    Ultrasonic Modem

    Created 5-13-2016 Andrew Aarestad

    Connect to an ultrasonic meter and report flow to the cloud.
*/


#include "Meter.h"
#include "LedController.h"
#include "PacketEncoder.h"


// ******************************************************
//  METER OPERATION
// ******************************************************

#define DEBUG_SERIAL_PORT Serial
#define DEBUG_SERIAL_BAUD 115200

#define METER_READ_PERIOD_SEC (2)

SYSTEM_MODE(MANUAL);


// ******************************************************
//  PROTOTYPES, DEFINES
// ******************************************************

void tick_1hz(void);

// ******************************************************
//  GLOBAL VARIABLES
// ******************************************************

byte mac[6]; // the MAC address of your Wifi shield
Timer timer_1hz(1000, tick_1hz);
static char json[256];
Meter meter;
int seconds_until_next_read;
LedController ledController;

// ******************************************************
//  SETUP
// ******************************************************

/**
* Setup Function, called by OS
*/
void setup() {

    WiFi.macAddress(mac);
    DEBUG_SERIAL_PORT.begin(DEBUG_SERIAL_BAUD);

    ledController.startControl();

    int counter = 6;
    DEBUG_SERIAL_PORT.print("Starting up meter in: ");
    while (counter-- > 0){
        if (counter % 2 == 0){
            ledController.setColor(110,40,150);
        } else {
            ledController.setColor(255, 100, 0);
        }

        delay(1000);
        DEBUG_SERIAL_PORT.print(counter);
        DEBUG_SERIAL_PORT.print(" ");
    }
    DEBUG_SERIAL_PORT.println("");
    DEBUG_SERIAL_PORT.println("");
    DEBUG_SERIAL_PORT.print("Starting now!");
    DEBUG_SERIAL_PORT.println("");

    ledController.stopControl();

    meter.connect();
    timer_1hz.start();

    seconds_until_next_read = 0;

}


// ******************************************************
//  MAIN PROGRAM
// ******************************************************

/**
* Periodic Loop Function, called by OS
*/
void loop()
{
    // Echo characters received over debug serial port
    while (DEBUG_SERIAL_PORT.available()){
        int inByte = DEBUG_SERIAL_PORT.read();
        DEBUG_SERIAL_PORT.write(inByte);
    }
}

/**
* 1 Hz Tick Function, called by timer
*
*/
void tick_1hz()
{
    if (seconds_until_next_read == 0){

        seconds_until_next_read = METER_READ_PERIOD_SEC;

        meter.read();

        blancett_data_t data = meter.getMeterState();
	      uint8_t *packet;
	      int packetLength;

        PacketEncoder::encodeBlancettMeterReadings(&data, &packet, &packetLength);
        /*Serial.println("Encoded packet!");
    		Serial.flush();*/

        Serial.printlnf("$PFLDDATA,2,%f,%f,%f*FF",
          data.timestamp,
          data.flow_rate,
          data.accumulation);

        /*Serial.printlnf("\n<blancett: t= %f, flow= %f, accum= %i>", data.timestamp, data.flow_rate, data.accumulation);
        Serial.write((const uint8_t *)packet, packetLength);
    		Serial.flush();*/

        free(packet);


    } else {
        seconds_until_next_read--;
    }
}
