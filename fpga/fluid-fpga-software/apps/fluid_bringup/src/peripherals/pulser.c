#include "microblaze_sleep.h"
#include "gpio.h"
#include "config.h"

void configure_pulser(float freq, int num_cycles)
{  
  unsigned short int phase_step;
  // unsigned short int duration;

  phase_step = (int) ( ((float) (1<<16)) / (25.0/freq));
  num_cycles = (int) (25.0 / freq * num_cycles);

  gpio_set_pulser_config_phase(phase_step);
  gpio_set_pulser_config_num_cycles(num_cycles);

  MB_Sleep(1);

  gpio_set_pulser_update();
  gpio_clear_pulser_update();

}


void pulser_init()
{
    // Configures the pulsers
    configure_pulser(DEFAULT_CENTER_FREQUENCY_MHZ, DEFAULT_PULSER_CYCLE_NUMBER);

    // Enables Power and Pulsers
    gpio_set_control_1();
    gpio_set_control_2();
}
