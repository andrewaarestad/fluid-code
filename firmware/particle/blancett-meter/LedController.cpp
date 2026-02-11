



#include "application.h"
#include "LedController.h"



/* _____PROJECT INCLUDES_____________________________________________________ */


/* _____GLOBAL VARIABLES_____________________________________________________ */



/* _____PUBLIC FUNCTIONS_____________________________________________________ */
/**
Constructor.


@ingroup setup
*/
LedController::LedController(void)
{


}


void LedController::startControl(void)
{
    RGB.control(true);
}

void LedController::stopControl(void)
{
    RGB.control(false);
}

void LedController::setColor(uint8_t red, uint8_t green, uint8_t blue)
{
    RGB.color(red,green,blue);
}


void LedController::ledDebugCode(led_debug_code_t debugCode, int numFlashes, led_duration_t duration)
{

    int r, g, b;


    switch (debugCode) {
        case DebugCodeOrange:
        {
            r = 255;
            g = 51;
            b = 0;
        }
        break;
        case DebugCodePurple:
        {
            r = 255;
            g = 0;
            b = 255;
        }
        break;
        case DebugCodeGreen:
        {
            r = 0;
            g = 255;
            b = 0;
        }
        break;
        case DebugCodeBlue:
        {
            r = 0;
            g = 0;
            b = 255;
        }
        break;
        case DebugCodeYellow:
        {
            r = 255;
            g = 255;
            b = 0;
        }
        break;
        case DebugCodeWhite:
        {
            r = 255;
            g = 255;
            b = 255;
        }
        break;
        case DebugCodeRed:
        {
            r = 255;
            g = 20;
            b = 20;
        }
        break;
        default:
        {
            r = 255;
            g = 255;
            b = 255;
        }
        break;
    }

    for (int ii=0; ii<numFlashes; ii++) {
        //RGB.brightness(255);
        RGB.color(r, g, b);
        delay(duration);
        //RGB.brightness(0);
        RGB.color(0,0,0);
        delay(50);
    }
}




/* _____PRIVATE FUNCTIONS____________________________________________________ */
/**
*/
