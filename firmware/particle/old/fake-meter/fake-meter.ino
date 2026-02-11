
/*
    Emulate a meter.
*/

#include "math.h"
#include <stdarg.h>

int counter = 0;

void setup() {



    Serial.begin(115200);

    Serial.println("");
    Serial.println("");
    Serial.println("==========================================");
    Serial.println("");




}


void loop() {

    if (++counter == 1000){
        Serial.println("Here");
        counter = 0;
    }


}
