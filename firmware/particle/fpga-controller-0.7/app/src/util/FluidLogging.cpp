
#include "Particle.h"

#include "FluidLogging.h"
#include "fluid_config.h"

byte mac[6]; // the MAC address of your Wifi shield

char dest1[1024];
char dest2[1024];

uint8_t computeChecksum(const char *sentence)
{
    uint8_t chk = 0;
    while (*sentence != 0) {
        chk ^= (uint8_t) *sentence;
        sentence++;
    }
    return chk;
}

void printSentence(const char *sentenceWithoutChecksum)
{
	uint8_t checksum = computeChecksum(sentenceWithoutChecksum + 1);  // Plus one, skip '$'

	sprintf(dest1, "$%s*%02x", sentenceWithoutChecksum, checksum);

    Serial.println(dest1);
    Serial.flush();
}

void FluidLogging::vinfo(const char *filename, int linenumber, const char *format, va_list argptr)
{
    vsprintf(dest1, format, argptr);
	uint32_t freemem = System.freeMemory();
    sprintf(dest2, "PFLDINFO,%lu,%lu,%s:%i,%s", millis(), freemem, filename, linenumber, dest1);
    printSentence(dest2);
}

void FluidLogging::info(const char *filename, int linenumber, const char* format, ...)
{
    va_list argptr;
    va_start(argptr, format);
    FluidLogging::vinfo(filename, linenumber, format, argptr);
    va_end(argptr);
}

void FluidLogging::data(const char* format, ...)
{
    va_list argptr;
    va_start(argptr, format);
    vsprintf(dest1, format, argptr);
    sprintf(dest2, "PFLDDATA,%s", dest1);
    va_end(argptr);
    printSentence(dest2);
}

void FluidLogging::error(const char *filename, int linenumber, const char* format, ...)
{
    va_list argptr;
    va_start(argptr, format);
    vsprintf(dest1, format, argptr);
    sprintf(dest2, "PFLDERR,%lu,%s:%i,%s", millis(), filename, linenumber, dest1);
    va_end(argptr);
    printSentence(dest2);
}

void FluidLogging::freeMem()
{
	uint32_t freemem = System.freeMemory();
	freeMemExtra("FREEMEM,%i", freemem);
}

void FluidLogging::freeMemExtra(const char *format, ...)
{
    va_list argptr;
    va_start(argptr, format);
    vsprintf(dest1, format, argptr);

	uint32_t freemem = System.freeMemory();

    sprintf(dest2, "PFLDMEM,%lu,%s", freemem, dest1);
    va_end(argptr);
    printSentence(dest2);

}


void FluidLogging::instrumentStartupInfo()
{

	LOG_INFO("START");


      int counter = 6;
      LOG_INFO("Starting up meter in: ");
      while (counter-- > 0){

          delay(1000);
          LOG_INFO("%i", counter);
      }
      LOG_INFO("Starting firmware v%i", FW_VERSION);

      LOG_INFO("System version: %s", System.version().c_str());


}

//void FluidLogging::instrumentMacAddress()
//{
//    WiFi.macAddress(mac);
//    Serial.print("|  MAC: ");
//    if (mac[5] < 0x10) { Serial.print("0"); }
//    Serial.print(mac[5],HEX);
//    Serial.print(":");
//    if (mac[4] < 0x10) { Serial.print("0"); }
//    Serial.print(mac[4],HEX);
//    Serial.print(":");
//    if (mac[3] < 0x10) { Serial.print("0"); }
//    Serial.print(mac[3],HEX);
//    Serial.print(":");
//    if (mac[2] < 0x10) { Serial.print("0"); }
//    Serial.print(mac[2],HEX);
//    Serial.print(":");
//    if (mac[1] < 0x10) { Serial.print("0"); }
//    Serial.print(mac[1],HEX);
//    Serial.print(":");
//    if (mac[0] < 0x10) { Serial.print("0"); }
//    Serial.print(mac[0],HEX);
//    Serial.println("                |");
//}
//
//void FluidLogging::instrumentMeterInfo()
//{
//  Serial.println("");
//  Serial.println("==========================================");
//  Serial.println("| Meter info:                            |");
//  Serial.println("|----------------------------------------|");
//  instrumentMacAddress();
//  Serial.print("|  Particle ID: ");
//  Serial.print(Particle.deviceID());
//  Serial.println(" |");
//  Serial.print("|  Firmware Version: ");
//  Serial.print(FW_VERSION);
//  Serial.println("                   |");
//  Serial.print("|  System Version: ");
//  Serial.print(System.version().c_str());
//  Serial.println("                 |");
//  Serial.print("|  Product ID: ");
//  Serial.println(PARTICLE_PRODUCT_ID);
//  Serial.print("|  Test mode: ");
//#if CHECKOUT_TEST_MODE
//  Serial.println("ON                         |");
//#else
//  Serial.println("OFF                        |");
//#endif
//  Serial.println("==========================================");
//  Serial.println("");
//}
