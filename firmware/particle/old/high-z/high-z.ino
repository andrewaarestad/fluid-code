
/*
    Place all pins into high impedance mode
*/

#include "math.h"
#include <stdarg.h>

STARTUP(System.disableFeature(FEATURE_WIFI_POWERSAVE_CLOCK));

void setup() {



    Serial.begin(9600);

    Serial.println("");
    Serial.println("");
    Serial.println("==========================================");
    Serial.println(" High Impedance Mode ");
    Serial.println("==========================================");
    Serial.println("");


    pinMode(D0, INPUT);
    pinMode(D1, INPUT);
    pinMode(D2, INPUT);
    pinMode(D3, INPUT);
    pinMode(D4, INPUT);
    pinMode(D5, INPUT);
    pinMode(D6, INPUT);
    pinMode(D7, INPUT);

    pinMode(A0, INPUT);
    pinMode(A1, INPUT);
    pinMode(A2, INPUT);
    pinMode(A3, INPUT);
    pinMode(A4, INPUT);
    pinMode(A5, INPUT);
    pinMode(A6, INPUT);
    pinMode(A7, INPUT);


    pinMode(P1S0, INPUT);
    pinMode(P1S1, INPUT);
    pinMode(P1S2, INPUT);
    pinMode(P1S3, INPUT);
    pinMode(P1S4, INPUT);
    pinMode(P1S5, INPUT);
    pinMode(WKP , INPUT);
    pinMode(TX , INPUT);
    pinMode(RX , INPUT);




    pinMode(P1S6, OUTPUT);
    int maxFreq = analogWriteMaxFrequency(P1S6);
    analogWrite(P1S6, 128, maxFreq);


    //HAL_RCC_MCOConfig(P1S6, RCC_MCO1SOURCE_SYSCLK, RCC_MCODIV_1);

}


void loop() {



}
