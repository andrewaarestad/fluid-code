#ifndef _FLUID_GPIO_H_
#define _FLUID_GPIO_H_



void gpio_init();
void gpio_set_system_ready();
void gpio_set_gpio1();
void gpio_clear_gpio1();
void gpio_set_pulser_update();
void gpio_clear_pulser_update();
void gpio_set_pulser_config_phase(int phase_step);
void gpio_set_pulser_config_num_cycles(int num_cycles);
void gpio_set_control_1();
void gpio_set_control_2();

void gpio_set_tx_channel_1();
void gpio_set_tx_channel_2();
void gpio_set_trigger();
void gpio_clear_trigger();

#endif
