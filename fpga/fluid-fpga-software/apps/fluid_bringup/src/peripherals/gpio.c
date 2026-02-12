
#include "xgpio.h"
#include "xparameters.h"

XGpio board_gpio;
XGpio pulser_gpio;
XGpio control_gpio;
XGpio trigger_gpio;
XGpio trigger_gate_gpio;
XGpio pulser_config;
XGpio pulser_update;
XGpio power_gate;
XGpio sys_rdy;
XGpio_Config GPIO_0_conf;

void gpio_init()
{

    // Configures Board GPIOs
    GPIO_0_conf.BaseAddress = XPAR_BOARD_GPIO_BASEADDR;
    GPIO_0_conf.DeviceId = XPAR_BOARD_GPIO_DEVICE_ID;
    GPIO_0_conf.InterruptPresent = XPAR_BOARD_GPIO_INTERRUPT_PRESENT;
    GPIO_0_conf.IsDual = XPAR_BOARD_GPIO_IS_DUAL;

    //Initialize the XGpio instance
    XGpio_CfgInitialize(&board_gpio, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

    // Configures Control GPIOs
    GPIO_0_conf.BaseAddress = XPAR_CONTROL_GPIO_BASEADDR;
    GPIO_0_conf.DeviceId = XPAR_CONTROL_GPIO_DEVICE_ID;
    GPIO_0_conf.InterruptPresent = XPAR_CONTROL_GPIO_INTERRUPT_PRESENT;
    GPIO_0_conf.IsDual = XPAR_CONTROL_GPIO_IS_DUAL;

    //Initialize the XGpio instance
    XGpio_CfgInitialize(&control_gpio, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

    // Configures Trigger GPIOs
    GPIO_0_conf.BaseAddress = XPAR_ENABLE_TRIGGER_BASEADDR;
    GPIO_0_conf.DeviceId = XPAR_ENABLE_TRIGGER_DEVICE_ID;
    GPIO_0_conf.InterruptPresent = XPAR_ENABLE_TRIGGER_INTERRUPT_PRESENT;
    GPIO_0_conf.IsDual = XPAR_ENABLE_TRIGGER_IS_DUAL;

    //Initialize the XGpio instance
    XGpio_CfgInitialize(&trigger_gpio, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

    // Configures Trigger GPIOs
    GPIO_0_conf.BaseAddress = XPAR_TRIGGER_GATE_BASEADDR;
    GPIO_0_conf.DeviceId = XPAR_TRIGGER_GATE_DEVICE_ID;
    GPIO_0_conf.InterruptPresent = XPAR_TRIGGER_GATE_INTERRUPT_PRESENT;
    GPIO_0_conf.IsDual = XPAR_TRIGGER_GATE_IS_DUAL;

    //Initialize the XGpio instance
    XGpio_CfgInitialize(&trigger_gate_gpio, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

    // Configures Pulser Configuration
    GPIO_0_conf.BaseAddress = XPAR_PULSER_CONFIG_BASEADDR;
    GPIO_0_conf.DeviceId = XPAR_PULSER_CONFIG_DEVICE_ID;
    GPIO_0_conf.InterruptPresent = XPAR_PULSER_CONFIG_INTERRUPT_PRESENT;
    GPIO_0_conf.IsDual = XPAR_PULSER_CONFIG_IS_DUAL;

    //Initialize the XGpio instance
    XGpio_CfgInitialize(&pulser_config, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

    // Configures Pulser Update
    GPIO_0_conf.BaseAddress = XPAR_PULSER_UPDATE_BASEADDR;
    GPIO_0_conf.DeviceId = XPAR_PULSER_UPDATE_DEVICE_ID;
    GPIO_0_conf.InterruptPresent = XPAR_PULSER_UPDATE_INTERRUPT_PRESENT;
    GPIO_0_conf.IsDual = XPAR_PULSER_UPDATE_IS_DUAL;

    //Initialize the XGpio instance
    XGpio_CfgInitialize(&pulser_update, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

    // Configures Pulser Update
    GPIO_0_conf.BaseAddress = XPAR_PS_GATE_GPIO_BASEADDR;
    GPIO_0_conf.DeviceId = XPAR_PS_GATE_GPIO_DEVICE_ID;
    GPIO_0_conf.InterruptPresent = XPAR_PS_GATE_GPIO_INTERRUPT_PRESENT;
    GPIO_0_conf.IsDual = XPAR_PS_GATE_GPIO_IS_DUAL;

    //Initialize the XGpio instance
    XGpio_CfgInitialize(&power_gate, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

    // Configures Sys Ready Pin
    GPIO_0_conf.BaseAddress = XPAR_SYS_RDY_BASEADDR;
    GPIO_0_conf.DeviceId = XPAR_SYS_RDY_DEVICE_ID;
    GPIO_0_conf.InterruptPresent = XPAR_SYS_RDY_INTERRUPT_PRESENT;
    GPIO_0_conf.IsDual = XPAR_SYS_RDY_IS_DUAL;

    //Initialize the XGpio instance
    XGpio_CfgInitialize(&sys_rdy, &GPIO_0_conf, GPIO_0_conf.BaseAddress);

}


void gpio_set_system_ready()
{

    // Signals that system is running
    XGpio_DiscreteWrite(&sys_rdy, 1, 0x1);
}


void gpio_set_gpio1()
{
    XGpio_DiscreteWrite(&board_gpio, 1, 1);
}

void gpio_clear_gpio1()
{
    XGpio_DiscreteWrite(&board_gpio, 1, 0);
}

void gpio_set_pulser_update()
{
    XGpio_DiscreteSet(&pulser_update, 1, 1);
}

void gpio_clear_pulser_update()
{
    XGpio_DiscreteSet(&pulser_update, 1, 0);
}

void gpio_set_pulser_config_phase(int phase_step)
{
    XGpio_DiscreteSet(&pulser_config, 1, phase_step);
}

void gpio_set_pulser_config_num_cycles(int num_cycles)
{
    XGpio_DiscreteSet(&pulser_config, 2, num_cycles);
}

void gpio_set_control_1()
{
    XGpio_DiscreteWrite(&control_gpio, 1, 0x1);
}

void gpio_set_control_2()
{
    XGpio_DiscreteWrite(&control_gpio, 2, 0x1);
}

void gpio_set_tx_channel_1()
{    
  // Enables TX on Channel 1
  XGpio_DiscreteSet(&trigger_gate_gpio, 1, 0x1);
  XGpio_DiscreteSet(&trigger_gate_gpio, 2, 0x0);
}

void gpio_set_tx_channel_2()
{
  // Enables TX on Channel 2
  XGpio_DiscreteSet(&trigger_gate_gpio, 1, 0x0);
  XGpio_DiscreteSet(&trigger_gate_gpio, 2, 0x1);   
}

void gpio_set_trigger()
{
  // Triggers
  XGpio_DiscreteSet(&trigger_gpio, 1, 0x1);
}

void gpio_clear_trigger()
{
  // Turns off trigger
  XGpio_DiscreteSet(&trigger_gpio, 1, 0x0);
}