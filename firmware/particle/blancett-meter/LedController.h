#ifndef LedController_h
#define LedController_h



typedef enum {
    DebugCodeGreen = 1,
    DebugCodeOrange = 2,
    DebugCodePurple = 3,
    DebugCodeBlue = 4,
    DebugCodeYellow = 5,
    DebugCodeWhite = 6,
    DebugCodeRed = 7
} led_debug_code_t;

typedef enum {
    DurationShort = 100,
    DurationMedium = 200,
    DurationLong = 500
} led_duration_t;


/* _____CLASS DEFINITIONS____________________________________________________ */
/**
*/
class LedController
{
  public:
    LedController();

    void startControl(void);
    void stopControl(void);
    void setColor(uint8_t red, uint8_t green, uint8_t blue);
    void ledDebugCode(led_debug_code_t debugCode, int numFlashes, led_duration_t duration);


  private:



};


#endif
