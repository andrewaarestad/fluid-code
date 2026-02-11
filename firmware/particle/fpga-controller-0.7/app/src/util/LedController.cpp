



#include "application.h"
#include "LedController.h"

typedef struct {
	int r;
	int g;
	int b;
} rgb_t;

rgb_t colorStructForDebugColor(led_debug_code_t debugColor);



void LedController::startControl(void)
{
    RGB.control(true);
    RGB.brightness(32);
}

void LedController::stopControl(void)
{
    RGB.control(false);
}

void LedController::setColor(uint8_t red, uint8_t green, uint8_t blue)
{
    RGB.color(red,green,blue);
}

void LedController::setColor(led_debug_code_t debugColor)
{
	rgb_t rgb = colorStructForDebugColor(debugColor);
	RGB.color(rgb.r, rgb.g, rgb.b);
}


void LedController::ledDebugCode(led_debug_code_t debugCode, int numFlashes, led_duration_t duration)
{


	rgb_t rgb = colorStructForDebugColor(debugCode);

    for (int ii=0; ii<numFlashes; ii++) {
        //RGB.brightness(64);
        RGB.color(rgb.r, rgb.g, rgb.b);
        delay(duration);
        //RGB.brightness(0);
        RGB.color(0,0,0);
        delay(50);
    }
}




/* _____PRIVATE FUNCTIONS____________________________________________________ */
/**
*/


rgb_t colorStructForDebugColor(led_debug_code_t debugColor)
{

    rgb_t rgb;

    switch (debugColor) {
        case DebugCodeOrange:
        {
            rgb.r = 255;
            rgb.g = 51;
            rgb.b = 0;
        }
        break;
        case DebugCodePurple:
        {
            rgb.r = 255;
            rgb.g = 0;
            rgb.b = 255;
        }
        break;
        case DebugCodeGreen:
        {
            rgb.r = 0;
            rgb.g = 255;
            rgb.b = 0;
        }
        break;
        case DebugCodeBlue:
        {
            rgb.r = 0;
            rgb.g = 0;
            rgb.b = 255;
        }
        break;
        case DebugCodeYellow:
        {
            rgb.r = 255;
            rgb.g = 255;
            rgb.b = 0;
        }
        break;
        case DebugCodeWhite:
        {
            rgb.r = 255;
            rgb.g = 255;
            rgb.b = 255;
        }
        break;
        case DebugCodeRed:
        {
            rgb.r = 255;
            rgb.g = 20;
            rgb.b = 20;
        }
        break;
        default:
        {
            rgb.r = 255;
            rgb.g = 255;
            rgb.b = 255;
        }
        break;
    }

    return rgb;
}
