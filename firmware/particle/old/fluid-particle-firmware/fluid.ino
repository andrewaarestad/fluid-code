
/*
    GP22 FIRMWARE

    Created 7-15-2015 Andrew Aarestad

    Controls a GP22 module to compute ultrasonic time-of-flight based water flow.
*/

#include "math.h"
#include <stdarg.h>

// GP22 interrupt comes in on MICRO_GPIO_6 == Photon A2
int GP22_INTERRUPT_PIN = D3;
int GP22_MANUAL_SS_PIN = A6;
int GP22_INTERRUPT_SIMULATION_PIN = D4;
#define PRINTF_BUFFER_SIZE 80
#define no_of_avg 5


#define PARAM_C0 1497           // Speed of sound in fresh water at 25C (m/s)
#define PARAM_L 0.0254          // Distance apart of sensors (m) (1 inch)
#define PARAM_ALPHA 0.2         // Angle of transducers in radians

#define TIMEOUT_MILLIS 5000

typedef enum {
    STATE_IDLE,
    STATE_WAITING_FOR_CALIBRATION,
    STATE_WAITING_FOR_UPSTREAM,
    STATE_WAITING_FOR_DOWNSTREAM
} gp22_state;

struct gp22_data {
    float CLKHS_freq;
    float CLKHS_freq_corr_fact;
    float CLKHS_freq_cal;
    float PW1ST;
    float TOF_diff_sum;
    float TOF_sum_sum;
    float Std_Dev_of_Diff;
    float TOF_diff_square_sum;
    int sum_counter;
    gp22_state state;
    byte Error_Bit;
    float average_Result_up;
    float Result_0_up;
    float Result_1_up;
    float Result_2_up;
    float average_Result_down;
    float Result_0_down;
    float Result_1_down;
    float Result_2_down;
    int status_byte_UP;
    int status_byte_DOWN;
    unsigned long timeoutStartMillis;
    unsigned long timeoutCurrentMillis;
};

struct gp22_data gp22;




void setup() {

    gp22.CLKHS_freq = 32.768;
    gp22.PW1ST = 0;
    gp22.TOF_diff_sum = 0;
    gp22.TOF_sum_sum = 0;
    gp22.sum_counter = 0;
    gp22.Std_Dev_of_Diff = 0;
    gp22.TOF_diff_square_sum = 0;
    gp22.state = STATE_IDLE;

    pinMode(GP22_INTERRUPT_PIN,INPUT);
    pinMode(GP22_MANUAL_SS_PIN,OUTPUT);
    digitalWrite(GP22_MANUAL_SS_PIN,HIGH);

    pinMode(GP22_INTERRUPT_SIMULATION_PIN,OUTPUT);
    digitalWrite(GP22_INTERRUPT_SIMULATION_PIN,HIGH);

    Serial.begin(115200);

    Serial.println("");
    Serial.println("");
    Serial.println("==========================================");
    Serial.println("");



    int counter = 5;
    while (counter-- > 0){
        delay(1000);
        Serial.print("Starting up in: ");
        Serial.println(counter);
    }

    gp22.state = STATE_IDLE;




}


void loop() {

    if (gp22.state == STATE_IDLE){
        Serial.println("IDLE: resetGP22()");
        resetGP22();
        gp22.timeoutStartMillis = millis();

    } else {

        if (digitalRead(GP22_INTERRUPT_PIN)==0){
            Serial.println("Interrupt!");

            // INTERRUPT_SIMULATION
            digitalWrite(GP22_INTERRUPT_SIMULATION_PIN,HIGH);


            if (gp22.state == STATE_WAITING_FOR_CALIBRATION){
                Serial.println("Calibration complete.");
                calibrationComplete();
                startTOFCycle();
            } else if (gp22.state == STATE_WAITING_FOR_UPSTREAM){
                Serial.println("Upstream complete.");
                upstreamComplete();
            } else if (gp22.state == STATE_WAITING_FOR_DOWNSTREAM){
                Serial.println("Downstream complete.");
                downstreamComplete();
                startTOFCycle();
            }

            gp22.timeoutStartMillis = millis();

        } else {

            gp22.timeoutCurrentMillis = millis();
            //Serial.print("Millis: ");
            //Serial.print(gp22.timeoutCurrentMillis);
            //Serial.print(" - ");
            //Serial.println(gp22.timeoutStartMillis);
            // handle rollover by simply extending the timeout period, since the rollover max is unknown
            if (gp22.timeoutCurrentMillis < gp22.timeoutStartMillis){
                gp22.timeoutStartMillis = 0;
            }
            if (gp22.timeoutCurrentMillis - gp22.timeoutStartMillis > TIMEOUT_MILLIS){
                Serial.println("Timeout!");
                gp22.state = STATE_IDLE;
            }


            // INTERRUPT_SIMULATION
            if (gp22.timeoutCurrentMillis - gp22.timeoutStartMillis > 1000){
                digitalWrite(GP22_INTERRUPT_SIMULATION_PIN,LOW);
            }
        }
    }



}


void Serial_printf(const char* fmt, ...) {
   char buff[PRINTF_BUFFER_SIZE];
   va_list args;
   va_start(args, fmt);
   vsnprintf(buff, PRINTF_BUFFER_SIZE, fmt, args);
   va_end(args);
   Serial.println(buff);
}


void enableSPI(){
    SPI.begin();
    delay(100);
    SPI.setBitOrder(MSBFIRST);
    SPI.setClockDivider(SPI_CLOCK_DIV64);  // Want about 1 MHz

    // USE SPI MODE 0
    // https://en.wikipedia.org/wiki/Serial_Peripheral_Interface_Bus#Mode_numbers
    // FROM GP22 DATA SHEET: The TDC-GP22 does only support the following SPI mode (Motorola specification)*:
    // Clock Phase Bit = 1 Clock Polarity Bit = 0
    SPI.setDataMode(SPI_MODE1);


    digitalWrite(GP22_MANUAL_SS_PIN,LOW);
}

void disableSPI(){
    SPI.end();

    digitalWrite(GP22_MANUAL_SS_PIN,HIGH);
}

void resetGP22(){
    Serial.println("GP22 Power-On Reset");
    // Power-On Reset
    gp22_send_1byte(0x50);
    delay(500);


    Serial.println("Writing GP22 config regs...");
    // Writing to the configuration registers (CR)
    // CR0: ANZ_FIRE=d20 DIV_FIRE=d3 ANZ_PER_CALRES=d0 ANZ_PORT=1...
    gp22_wr_config_reg(0x80, 0x430BE800);
    // CR1: ...
    gp22_wr_config_reg(0x81, 0x21444000);
    // CR2: EN_INT=b0101 RFEDGE1=RFEDGE=0 DELVAL1=d5000 ID2=0
    gp22_wr_config_reg(0x82, 0xA0138800);
    // CR3: EN_AUTOCALC=1 EN_FIRST_WAVE=1 DELREL1=d8 DELREL2=d9 DELREL3=d10
    gp22_wr_config_reg(0x83, 0xD0A24800);
    // CR4: DIS_PW=0 EDGE_PW=0 OFFSRNG1=0 OFFSRNG2=1 OFFS=0 ID4=0
    gp22_wr_config_reg(0x84, 0x10004000);
    // CR5: FIRE_UP=1
    gp22_wr_config_reg(0x85, 0x40000000);
    // CR6: ...
    gp22_wr_config_reg(0x86, 0xC0C06100);


    Serial.println("Starting GP22 calibration");
    // Initialize GP22
    gp22_send_1byte(0x70);

    // Calibrate high-speed clock
    gp22_send_1byte(0x03);


    gp22.state = STATE_WAITING_FOR_CALIBRATION;
    Serial.println("Waiting for GP22 interrupt...");

}

void calibrationComplete(){
    Serial.println("Reading clock correction factor...");
    //Calculate Correction factor
    //The time interval to be measured is set by ANZ_PER_CALRES
    //which defines the number of periods of the 32.768 kHz clock:
    //2 periods = 61.03515625 μs
    gp22.CLKHS_freq_corr_fact = 61.03515625 / gp22_read_reg32(0xB0,16) * gp22.CLKHS_freq;

    Serial.print("Correction factor for clock = ");
    Serial.println(gp22.CLKHS_freq_corr_fact,4  );


    gp22.CLKHS_freq_cal = gp22.CLKHS_freq * gp22.CLKHS_freq_corr_fact; // Calibrated Clock frequency
}

void startTOFCycle(){
    //--------------------------------------------------------------------------
    // Start Time Of Flight Measurement Cycle
    Serial.println("");
    Serial.println("GP22 Starting TOF cycle...");
    // Initialize GP22
    gp22_send_1byte(0x70);

    gp22_send_1byte(0x05);
    gp22.Error_Bit=0;

    gp22.state = STATE_WAITING_FOR_UPSTREAM;
    Serial.println("Waiting for GP22 interrupt...");
}



void upstreamComplete(){


    // Read the Status Register
    gp22.status_byte_UP = gp22_read_reg16(0xB4,0);
    gp22.Error_Bit += gp22.status_byte_UP & 0x1E00;

    // Result_UP, TOF in μs
    // RES_0 to RES_2 to be displayed only for evaluation purposes
    // RES_3 will be used for e.g. flow calculation
    gp22.Result_0_up = gp22_read_reg32(0xB0,16)/gp22.CLKHS_freq_cal;
    gp22.Result_1_up = gp22_read_reg32(0xB1,16)/gp22.CLKHS_freq_cal;
    gp22.Result_2_up = gp22_read_reg32(0xB2,16)/gp22.CLKHS_freq_cal;
    gp22.average_Result_up = gp22_read_reg32(0xB3,16)/gp22.CLKHS_freq_cal;

    Serial.println("Starting downstream measurement...");

    // Initialize GP22
    gp22_send_1byte(0x70);

    gp22.state = STATE_WAITING_FOR_DOWNSTREAM;
    Serial.println("Waiting for GP22 interrupt...");


}

void downstreamComplete(){


    // Read the Status Register
    gp22.status_byte_DOWN = gp22_read_reg16(0xB4,0);
    gp22.Error_Bit += gp22.status_byte_DOWN & 0x1E00;

    // Result_DOWN, TOF in μs
    // RES_0 to RES_2 to be displayed only for evaluation purposes
    // RES_3 will be used for e.g. flow calculation
    gp22.Result_0_down = gp22_read_reg32(0xB0,16) / gp22.CLKHS_freq_cal;
    gp22.Result_1_down = gp22_read_reg32(0xB1,16) / gp22.CLKHS_freq_cal;
    gp22.Result_2_down = gp22_read_reg32(0xB2,16) / gp22.CLKHS_freq_cal;
    gp22.average_Result_down = gp22_read_reg32(0xB3,16) / gp22.CLKHS_freq_cal;

    if (gp22.Error_Bit > 0) {
        //gp22_analyse_error_bit(Bus_Type);
        Serial_printf("\nTOF-Measurement are skipped\n");

    } else {

    //------------------------------------------------------------------------
    // Result after two measurements (first UPSTREAM then DOWNSTREAM)
    // Calculate UP- / DOWNSTREAM transit time difference with MCU

        // Divider for multihit sum (1..3)
        gp22.average_Result_up /= 3;
        gp22.average_Result_down /= 3;


        // discharge time in ns
        gp22.Result_0_up *= 1000;
        gp22.Result_1_up *= 1000;
        gp22.Result_2_up *= 1000;
        gp22.average_Result_up *= 1000;


        gp22.Result_0_down *= 1000;
        gp22.Result_1_down *= 1000;
        gp22.Result_2_down *= 1000;
        gp22.average_Result_down *= 1000;


        gp22.PW1ST += gp22_read_reg8(0xB8,7);

        // print results
        Serial.print("Status Byte Up= ");
        Serial.print(gp22.status_byte_UP,HEX);
        Serial.print(" / Down= ");
        Serial.println(gp22.status_byte_DOWN,HEX);
        Serial.print("Result_0 Up= ");
        Serial.print(gp22.Result_0_up,3);
        Serial.print(" ns / Down= ");
        Serial.println(gp22.Result_0_down,3);

        Serial.print("Result_1 Up= ");
        Serial.print(gp22.Result_1_up,3);
        Serial.print(" ns / Down= ");
        Serial.println(gp22.Result_1_down,3);

        Serial.print("Result_2 Up= ");
        Serial.print(gp22.Result_2_up,3);
        Serial.print(" ns / Down= ");
        Serial.println(gp22.Result_2_down,3);

        Serial.print("Result_3 Up= ");
        Serial.print(gp22.average_Result_up,3);
        Serial.print(" ns / Down= ");
        Serial.println(gp22.average_Result_down,3);

        float Time_of_flight_diff = gp22.average_Result_up - gp22.average_Result_down;

        Serial.print("TOF Res3 Diff (Up-Down)= ");
        Serial.println(Time_of_flight_diff,3);

        float Time_of_flight_sum = gp22.average_Result_up + gp22.average_Result_down;
        Serial.print("Sum RES_3(Up+Down)= ");
        Serial.println(Time_of_flight_sum,3);

        // to add up
        gp22.TOF_diff_sum += Time_of_flight_diff;
        gp22.TOF_diff_square_sum = gp22.TOF_diff_square_sum + (Time_of_flight_diff * Time_of_flight_diff);
        gp22.TOF_sum_sum += Time_of_flight_sum;

        gp22.sum_counter ++;

        if (gp22.sum_counter > no_of_avg)    // Output after no_of_avg measurements
        {
            float TOF_diff_avg = gp22.TOF_diff_sum / no_of_avg;
            Serial.print("Avg. value of difference = ");
            Serial.println(TOF_diff_avg,3);
            gp22.Std_Dev_of_Diff = sqrt((gp22.TOF_diff_square_sum - (gp22.TOF_diff_square_sum/no_of_avg)) / (no_of_avg - 1));
            Serial.print("Std.Dev. of Diff. = ");
            Serial.println(gp22.Std_Dev_of_Diff*1000,3);

            Serial.print("PW1ST = ");
            Serial.println(gp22.PW1ST/(no_of_avg),2);

            float flowRate = TOF_diff_avg * PARAM_C0 * PARAM_C0 / (2 * PARAM_L * cos(PARAM_ALPHA));
            Serial.print("FLOW RATE: ");
            Serial.println(flowRate,3);


            gp22.Std_Dev_of_Diff = 0;
            gp22.TOF_diff_sum = 0;
            gp22.TOF_diff_square_sum = 0;
            gp22.sum_counter = 1;

            gp22.PW1ST = 0;
        }
    }
}



void gp22_send_1byte(byte value){

    enableSPI();

    Serial.print("Send 1 byte: ");

    sendByte(value);

    Serial.println("");

    disableSPI();
}

void gp22_wr_config_reg(byte regNumber, int value){

    Serial.print("Write config reg: ");
    Serial.print(regNumber,HEX);
    Serial.print(": ");

    enableSPI();

    sendByte(regNumber);
    sendByte((value >> 24) & 0xFF);
    sendByte((value >> 16) & 0xFF);
    sendByte((value >> 8) & 0xFF);
    sendByte((value) & 0xFF);

    disableSPI();

    Serial.println("");

}


float gp22_read_reg32(byte regNumber, int fracBits){

    enableSPI();


    Serial.print("Read reg: ");
    Serial.print(regNumber,HEX);
    Serial.print(": ");

    byte response[4];
    sendByte(regNumber);

    response[3] = sendByte(0);
    response[2] = sendByte(0);
    response[1] = sendByte(0);
    response[0] = sendByte(0);

    int result = response[0] + (response[1]<<8) + (response[2]<<16) + (response[3]<<24);

    disableSPI();

    Serial.print(" => ");
    Serial.println(result,HEX);

    return result / (2^fracBits);

}

float gp22_read_reg16(byte regNumber, int fracBits){

    enableSPI();

    Serial.print("Read reg: ");
    Serial.print(regNumber,HEX);
    Serial.print(": ");

    byte response[2];
    sendByte(regNumber);

    response[1] = sendByte(0);
    response[0] = sendByte(0);

    int result = response[0] + (response[1]<<8);

    disableSPI();

    Serial.print(" => ");
    Serial.println(result,HEX);

    return result / (2^fracBits);

}

float gp22_read_reg8(byte regNumber, int fracBits){

    enableSPI();

    Serial.print("Read reg: ");
    Serial.print(regNumber,HEX);
    Serial.print(": ");

    byte response;
    sendByte(regNumber);

    response = sendByte(0);

    int result = response;

    disableSPI();

    Serial.print(" => ");
    Serial.println(result,HEX);

    return result / (2^fracBits);

}


byte sendByte(byte data){

    Serial.print(data,HEX);

    byte response;
    response = SPI.transfer(data);

    return response;

}
