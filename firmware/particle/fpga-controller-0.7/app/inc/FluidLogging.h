
#ifndef FLUID_LOGGING_H
#define FLUID_LOGGING_H

#include <cstring>
#include <stdarg.h>

#define __FILENAME__ (strrchr(__FILE__, '/') ? strrchr(__FILE__, '/') + 1 : __FILE__)

#define LOG_INFO(format, ...) FluidLogging::info(__FILENAME__, __LINE__, format, ## __VA_ARGS__)
#define LOG_ERROR(format, ...) FluidLogging::info(__FILENAME__, __LINE__, format, ## __VA_ARGS__)

class FluidLogging
{
  public:

    static void instrumentStartupInfo();

    static void vinfo(const char *filename, int linenumber, const char *format, va_list args);
    static void info(const char *filename, int linenumber, const char* format, ...);
    static void data(const char* format, ...);
    static void error(const char *filename, int linenumber, const char* format, ...);

    static void freeMemExtra(const char *format, ...);
    static void freeMem();


  private:



};

#endif
