

#define DEBUG_SERIAL_PORT Serial
#define DEBUG_SERIAL_BAUD 9600

#define METER_SERIAL_PORT Serial1
#define METER_SERIAL_BAUD 9600


#define RTS_PIN D0


SYSTEM_MODE(MANUAL);

Timer timer_1hz(1000, tick_1hz);

void setup()
{

    DEBUG_SERIAL_PORT.begin(DEBUG_SERIAL_BAUD);
    METER_SERIAL_PORT.begin(METER_SERIAL_BAUD);

    DEBUG_SERIAL_PORT.println("Bridge mode");

    pinMode(RTS_PIN, OUTPUT);

    digitalWrite(RTS_PIN,LOW);


    timer_1hz.start();
}

void loop()
{

    /*
    if (DEBUG_SERIAL_PORT.available()){

        digitalWrite(RTS_PIN,HIGH);
    } else {

        digitalWrite(RTS_PIN,LOW);
    }
    // Echo characters received over debug serial port
    while (DEBUG_SERIAL_PORT.available()){
        int inByte = DEBUG_SERIAL_PORT.read();
        DEBUG_SERIAL_PORT.write(inByte);
        METER_SERIAL_PORT.write(inByte);
    }

    digitalWrite(RTS_PIN,LOW);

    while(METER_SERIAL_PORT.available()){
        int inByte = METER_SERIAL_PORT.read();
        DEBUG_SERIAL_PORT.write(inByte);
    }

    */

        digitalWrite(RTS_PIN,LOW);

    while(METER_SERIAL_PORT.available()){
        int inByte = METER_SERIAL_PORT.read();
        DEBUG_SERIAL_PORT.write(inByte);
    }

}


void tick_1hz()
{
    DEBUG_SERIAL_PORT.println("Sending command...");

    digitalWrite(RTS_PIN,HIGH);

    METER_SERIAL_PORT.write('d');
    METER_SERIAL_PORT.write('v');
    METER_SERIAL_PORT.write(0xD);
    METER_SERIAL_PORT.write(0xA);


}
