## System Clock
create_clock -period 40.0 -name fluid_sys_clk [get_ports fluid_sys_clk_p[0]]

## Pulser
set_property PACKAGE_PIN D4 [get_ports {pulser1*[0]}]
set_property PACKAGE_PIN D3 [get_ports {pulser1*[1]}]
set_property PACKAGE_PIN F4 [get_ports {pulser1*[2]}]
set_property PACKAGE_PIN E2 [get_ports {pulser2*[0]}]
set_property PACKAGE_PIN D2 [get_ports {pulser2*[1]}]
set_property PACKAGE_PIN H2 [get_ports {pulser2*[2]}]

set_property IOSTANDARD LVCMOS33 [get_ports {pulser1*[*]}]
set_property IOSTANDARD LVCMOS33 [get_ports {pulser2*[*]}]

set_output_delay 0.10 [get_ports pulser*]

#set_property PACKAGE_PIN F3 [get_ports {pulser_en}]

#shdn_n
set_property IOSTANDARD LVCMOS33 [get_ports {power_enable*[0]}]
set_property PACKAGE_PIN G2 [get_ports {power_enable*[0]}]

set_property PACKAGE_PIN F3 [get_ports {pulser_enable*[0]}]
set_property IOSTANDARD LVCMOS33 [get_ports {pulser_enable*[0]}]

#########################################################################
## ADC Data

# Data Clock, E15 E16
create_clock -period 13.333 -name dclk -waveform {3.333 10.000} [get_ports data_clk_p]
create_clock -period 13.333 -name v_dclk -waveform {0.000 6.667}
set_property PACKAGE_PIN D15 [get_ports data_clk_p]
set_property PACKAGE_PIN C15 [get_ports data_clk_n]
set_property IOSTANDARD LVDS_25 [get_ports data_clk*]

# Frame Sync
set_property PACKAGE_PIN U12 [get_ports {channel_p[0]}]
set_property PACKAGE_PIN V12 [get_ports {channel_n[0]}]

# Data
set_property PACKAGE_PIN K15 [get_ports {channel_p[1]}]
set_property PACKAGE_PIN J15 [get_ports {channel_n[1]}]
set_property PACKAGE_PIN V10 [get_ports {channel_p[2]}]
set_property PACKAGE_PIN V11 [get_ports {channel_n[2]}]

set_property PACKAGE_PIN J17 [get_ports {channel_p[3]}]
set_property PACKAGE_PIN J18 [get_ports {channel_n[3]}]
set_property PACKAGE_PIN U14 [get_ports {channel_p[4]}]
set_property PACKAGE_PIN V14 [get_ports {channel_n[4]}]

set_property IOSTANDARD LVDS_25 [get_ports channel*]

set_input_delay -clock v_dclk -rise -max 0.200 [get_ports channel*]
set_input_delay -clock v_dclk -fall -max 0.200 [get_ports channel*]
set_input_delay -clock v_dclk -rise -min -0.200 [get_ports channel*]
set_input_delay -clock v_dclk -fall -min -0.200 [get_ports channel*]

#########################################################################
## ADC Control

set_property IOSTANDARD LVCMOS33 [get_ports adc_*]
set_property PACKAGE_PIN D13 [get_ports {adc_spi_ss[0]}]
set_property PACKAGE_PIN B18 [get_ports adc_spi_sck]
set_property PACKAGE_PIN A18 [get_ports adc_spi_mosi]
set_property PACKAGE_PIN K16 [get_ports adc_spi_miso]

########################################################################
## CLK Sync

set_property IOSTANDARD LVCMOS33 [get_ports clk_sync]
set_property PACKAGE_PIN D12 [get_ports clk_sync]

# Board CLK
set_property PACKAGE_PIN E15 [get_ports {fluid_sys_clk_p[0]}]
set_property PACKAGE_PIN E16 [get_ports {fluid_sys_clk_n[0]}]
set_property IOSTANDARD LVDS_25 [get_ports fluid_sys_clk*]
set_property CLOCK_DEDICATED_ROUTE BACKBONE [get_nets fluid_bd_i/adc_clock/inst/clk_in1_fluid_bd_adc_clock_0]

#########################################################################
## False Path Through CDC

set_false_path -through [get_cells fluid_bd_i/CDC_*]

