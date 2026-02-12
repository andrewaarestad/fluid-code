## System Clock
create_clock -period 40.0 -name fluid_sys_clk [get_ports fluid_sys_clk_p[0]]
set_property DIFF_TERM TRUE  [get_ports fluid_sys_clk_p[0]]

# Reset
set_property PACKAGE_PIN N9 [get_ports sys_rstn]
set_property IOSTANDARD LVCMOS33 [get_ports sys_rstn]

# System Ready
set_property PACKAGE_PIN T10 [get_ports sys_ready]
set_property IOSTANDARD LVCMOS33 [get_ports sys_ready]

## Pulser
# SEL
set_property PACKAGE_PIN N11 [get_ports {pulser1*[0]}] 
# A
set_property PACKAGE_PIN N14 [get_ports {pulser1*[1]}] 
# B
set_property PACKAGE_PIN P10 [get_ports {pulser1*[2]}] 
# SEL
set_property PACKAGE_PIN N12 [get_ports {pulser2*[0]}] 
# A
set_property PACKAGE_PIN P14 [get_ports {pulser2*[1]}] 
# B
set_property PACKAGE_PIN P11 [get_ports {pulser2*[2]}] 

set_property IOSTANDARD LVCMOS33 [get_ports {pulser1*[*]}]
set_property IOSTANDARD LVCMOS33 [get_ports {pulser2*[*]}]

set_output_delay 0.10 [get_ports pulser*]

#set_property PACKAGE_PIN F3 [get_ports {pulser_en}]

#shdn_n
set_property IOSTANDARD LVCMOS33 [get_ports {power_enable*[0]}]
set_property PACKAGE_PIN T13 [get_ports {power_enable*[0]}]

set_property PACKAGE_PIN P13 [get_ports {pulser_enable*[0]}]
set_property IOSTANDARD LVCMOS33 [get_ports {pulser_enable*[0]}]

#########################################################################
## ADC Data

# Data Clock, E15 E16
create_clock -period 13.333 -name dclk -waveform {3.333 10.000} [get_ports data_clk_p]
create_clock -period 13.333 -name v_dclk -waveform {0.000 6.667}
set_property PACKAGE_PIN D13 [get_ports data_clk_p]
set_property PACKAGE_PIN C13 [get_ports data_clk_n]
set_property IOSTANDARD LVDS_25 [get_ports data_clk*]
set_property DIFF_TERM TRUE  [get_ports data_clk_p]

# Frame Sync
set_property PACKAGE_PIN A8 [get_ports {channel_p[0]}]
set_property PACKAGE_PIN A9 [get_ports {channel_n[0]}]

# Data
#1Ap
set_property PACKAGE_PIN C16 [get_ports {channel_p[1]}] 
#1An
set_property PACKAGE_PIN B16 [get_ports {channel_n[1]}] 
#1Bp
set_property PACKAGE_PIN B15 [get_ports {channel_p[2]}] 
#1Bn
set_property PACKAGE_PIN A15 [get_ports {channel_n[2]}] 

#2Ap
set_property PACKAGE_PIN B9 [get_ports {channel_p[3]}] 
#2An
set_property PACKAGE_PIN A10 [get_ports {channel_n[3]}] 
#2Bp
set_property PACKAGE_PIN A13 [get_ports {channel_p[4]}] 
#2Bn
set_property PACKAGE_PIN A14 [get_ports {channel_n[4]}] 

set_property IOSTANDARD LVDS_25 [get_ports channel*]
set_property DIFF_TERM TRUE  [get_ports channel*]


set_input_delay -clock v_dclk -rise -max 0.200 [get_ports channel*]
set_input_delay -clock v_dclk -fall -max 0.200 [get_ports channel*]
set_input_delay -clock v_dclk -rise -min -0.200 [get_ports channel*]
set_input_delay -clock v_dclk -fall -min -0.200 [get_ports channel*]

#########################################################################
## ADC Control

set_property IOSTANDARD LVCMOS33 [get_ports adc_*]
set_property PACKAGE_PIN R16 [get_ports {adc_spi_ss[0]}]
set_property PACKAGE_PIN T14 [get_ports adc_spi_sck]
set_property PACKAGE_PIN T15 [get_ports adc_spi_mosi]
set_property PACKAGE_PIN N13 [get_ports adc_spi_miso]

########################################################################
## CLK Sync

set_property IOSTANDARD LVCMOS33 [get_ports sync_clk]
set_property PACKAGE_PIN R10 [get_ports sync_clk]

# Board CLK
set_property PACKAGE_PIN E12 [get_ports {fluid_sys_clk_p[0]}]
set_property PACKAGE_PIN E13 [get_ports {fluid_sys_clk_n[0]}]
set_property IOSTANDARD LVDS_25 [get_ports fluid_sys_clk*]
#set_property CLOCK_DEDICATED_ROUTE BACKBONE [get_nets fluid_bd_i/adc_clock/inst/clk_in1_fluid_bd_adc_clock_0]

#########################################################################
## Slave SPI Port

set_property CLOCK_DEDICATED_ROUTE FALSE [get_nets spi_clk_IBUF] 
set_property IOSTANDARD LVCMOS33 [get_ports spi_*]
set_property PACKAGE_PIN P8 [get_ports {spi_cs_n}]
set_property PACKAGE_PIN R8 [get_ports {spi_clk}]
set_property PACKAGE_PIN T7 [get_ports {spi_miso}]
set_property PACKAGE_PIN T8 [get_ports {spi_mosi}]

#########################################################################
## False Path Through CDC

set_false_path -through [get_cells fluid_bd_i/CDC_*]

#########################################################################
## QSPI
set_property IOSTANDARD LVCMOS33 [get_ports qspi_*]
set_property PACKAGE_PIN J13 [get_ports {qspi_io0_io}]
set_property PACKAGE_PIN J14 [get_ports {qspi_io1_io}]
set_property PACKAGE_PIN K15 [get_ports {qspi_io2_io}]
set_property PACKAGE_PIN K16 [get_ports {qspi_io3_io}]
set_property PACKAGE_PIN M15 [get_ports {qspi_sck_io}]
set_property PACKAGE_PIN L12 [get_ports {qspi_ss_io}]

###########################################################################
## Debug

set_property PACKAGE_PIN T5 [get_ports tx]
set_property IOSTANDARD LVCMOS33 [get_ports tx]

set_property PACKAGE_PIN L13 [get_ports rx]
set_property IOSTANDARD LVCMOS33 [get_ports rx]
