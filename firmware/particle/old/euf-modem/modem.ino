
/*
    Ultrasonic Modem

    Created 5-13-2016 Andrew Aarestad

    Connect to an ultrasonic meter and report flow to the cloud.
*/


#include "Meter.h"
#include "LedController.h"


// ******************************************************
//  PARTICLE CLOUD SETUP
// ******************************************************

#define FW_VERSION 5

//#define PARTICLE_PRODUCT_ID 1276        // Photon
//#define PLATFORM_DESCRIPTOR "(Photon)             |"

#define PARTICLE_PRODUCT_ID 777         // P1
#define PLATFORM_DESCRIPTOR "(P1)                  |"

// Select one and only one environment...
//#define ENV_SELECTION_DEV
//#define ENV_SELECTION_STAGING
#define ENV_SELECTION_PRODUCTION

// ******************************************************
//  METER OPERATION
// ******************************************************

//#define FAKE_MODE true
#define FAKE_MODE false

#define CHECKOUT_TEST_MODE false

#define DEBUG_SERIAL_PORT Serial
#define DEBUG_SERIAL_BAUD 9600

#define METER_READ_PERIOD_SEC (5)

// ******************************************************
//  CONFIGURATION MACROS
// ******************************************************

// Register Particle Product ID so cloud knows which firmware to distribute to devices.
PRODUCT_ID(PARTICLE_PRODUCT_ID)

// Register version with Particle
PRODUCT_VERSION(FW_VERSION)

// Use manual system mode in test mode so we don't automatically try to connect to particle cloud
#if CHECKOUT_TEST_MODE
SYSTEM_MODE(MANUAL);
#endif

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
Meter meter(FAKE_MODE);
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
            ledController.setColor(0, 90, 255);
        } else {
            ledController.setColor(255, 165, 0);
        }

        delay(1000);
        DEBUG_SERIAL_PORT.print(counter);
        DEBUG_SERIAL_PORT.print(" ");
    }
    DEBUG_SERIAL_PORT.println("");
    DEBUG_SERIAL_PORT.println("");
    DEBUG_SERIAL_PORT.print("Starting firmware v");
    DEBUG_SERIAL_PORT.print(FW_VERSION);
    DEBUG_SERIAL_PORT.print(" in ");
    if (meter.isFake()){
        DEBUG_SERIAL_PORT.print("FAKE");
    } else {
        DEBUG_SERIAL_PORT.print("NORMAL");
    }
    DEBUG_SERIAL_PORT.println(" mode.");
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

        DEBUG_SERIAL_PORT.println("");
        DEBUG_SERIAL_PORT.println("==========================================");
        DEBUG_SERIAL_PORT.println("| Meter info:                            |");
        DEBUG_SERIAL_PORT.println("|----------------------------------------|");
        instrumentMacAddress();
        DEBUG_SERIAL_PORT.print("|  Particle ID: ");
        DEBUG_SERIAL_PORT.print(Particle.deviceID());
        DEBUG_SERIAL_PORT.println(" |");
        DEBUG_SERIAL_PORT.print("|  Firmware Version: ");
        DEBUG_SERIAL_PORT.print(FW_VERSION);
        DEBUG_SERIAL_PORT.println("                   |");
        DEBUG_SERIAL_PORT.print("|  Product ID: ");
        DEBUG_SERIAL_PORT.print(PARTICLE_PRODUCT_ID);
        DEBUG_SERIAL_PORT.print(" ");
        DEBUG_SERIAL_PORT.println(PLATFORM_DESCRIPTOR);
        DEBUG_SERIAL_PORT.print("|  Environment: ");
#ifdef ENV_SELECTION_DEV
        DEBUG_SERIAL_PORT.println("Dev                      |");
#endif
#ifdef ENV_SELECTION_STAGING
        DEBUG_SERIAL_PORT.println("Staging                  |");
#endif
#ifdef ENV_SELECTION_PRODUCTION
        DEBUG_SERIAL_PORT.println("Production               |");
#endif
        DEBUG_SERIAL_PORT.print("|  Data Mode: ");
#if FAKE_MODE
        DEBUG_SERIAL_PORT.println("Fake                       |");
#else
        DEBUG_SERIAL_PORT.println("Real Data                  |");
#endif
        DEBUG_SERIAL_PORT.print("|  Test mode: ");
#if CHECKOUT_TEST_MODE
        DEBUG_SERIAL_PORT.println("ON                         |");
#else
        DEBUG_SERIAL_PORT.println("OFF                        |");
#endif
        DEBUG_SERIAL_PORT.print("|  Modbus Slave ID: ");
        if (MODBUS_SLAVE_ID < 10){
            DEBUG_SERIAL_PORT.print(" ");
        }
        DEBUG_SERIAL_PORT.print(MODBUS_SLAVE_ID);
        DEBUG_SERIAL_PORT.println("                   |");
        DEBUG_SERIAL_PORT.println("==========================================");
        DEBUG_SERIAL_PORT.println("");
        DEBUG_SERIAL_PORT.println("Reading meter...");

        meter.read();

        if (Particle.connected()){
            sendMeterStateToCloud();
        } else {
            DEBUG_SERIAL_PORT.println("Not connected, skipping send to cloud.");
        }

        DEBUG_SERIAL_PORT.print("\nNext update in: ");

    } else {
        seconds_until_next_read--;
        DEBUG_SERIAL_PORT.print(seconds_until_next_read);
        DEBUG_SERIAL_PORT.print(" ");
    }
}


// ******************************************************
//  HELPERS
// ******************************************************

void instrumentMacAddress(){
    DEBUG_SERIAL_PORT.print("|  MAC: ");
    if (mac[5] < 0x10) { DEBUG_SERIAL_PORT.print("0"); }
    DEBUG_SERIAL_PORT.print(mac[5],HEX);
    DEBUG_SERIAL_PORT.print(":");
    if (mac[4] < 0x10) { DEBUG_SERIAL_PORT.print("0"); }
    DEBUG_SERIAL_PORT.print(mac[4],HEX);
    DEBUG_SERIAL_PORT.print(":");
    if (mac[3] < 0x10) { DEBUG_SERIAL_PORT.print("0"); }
    DEBUG_SERIAL_PORT.print(mac[3],HEX);
    DEBUG_SERIAL_PORT.print(":");
    if (mac[2] < 0x10) { DEBUG_SERIAL_PORT.print("0"); }
    DEBUG_SERIAL_PORT.print(mac[2],HEX);
    DEBUG_SERIAL_PORT.print(":");
    if (mac[1] < 0x10) { DEBUG_SERIAL_PORT.print("0"); }
    DEBUG_SERIAL_PORT.print(mac[1],HEX);
    DEBUG_SERIAL_PORT.print(":");
    if (mac[0] < 0x10) { DEBUG_SERIAL_PORT.print("0"); }
    DEBUG_SERIAL_PORT.print(mac[0],HEX);
    DEBUG_SERIAL_PORT.println("                |");
}

void sendMeterStateToCloud() {
    sprintf(json,
        "{\"v\":%i,\"f\":%.2f,\"a\":%i,\"s\":%i,\"e\":%i}",
        FW_VERSION,
        meter.getMostRecentFlowRate(),
        meter.getMostRecentAccumulation(),
        meter.getMostRecentSignalQuality(),
        meter.getMostRecentErrorState());

#ifdef ENV_SELECTION_DEV
        Particle.publish("fluid-publish-data-dev", json, 60, PRIVATE);
#endif
#ifdef ENV_SELECTION_STAGING
        Particle.publish("fluid-publish-data-staging", json, 60, PRIVATE);
#endif
#ifdef ENV_SELECTION_PRODUCTION
        Particle.publish("fluid-publish-data-prod", json, 60, PRIVATE);
#endif

}
