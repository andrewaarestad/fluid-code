# Definitional proc to organize widgets for parameters.
proc init_gui { IPINST } {
  ipgui::add_param $IPINST -name "Component_Name"
  #Adding Page
  set Page_0 [ipgui::add_page $IPINST -name "Page 0"]
  set C_adc_data_TDATA_WIDTH [ipgui::add_param $IPINST -name "C_adc_data_TDATA_WIDTH" -parent ${Page_0} -widget comboBox]
  set_property tooltip {Width of S_AXIS address bus. The slave accepts the read and write addresses of width C_M_AXIS_TDATA_WIDTH.} ${C_adc_data_TDATA_WIDTH}
  set C_adc_data_START_COUNT [ipgui::add_param $IPINST -name "C_adc_data_START_COUNT" -parent ${Page_0}]
  set_property tooltip {Start count is the numeber of clock cycles the master will wait before initiating/issuing any transaction.} ${C_adc_data_START_COUNT}


}

proc update_PARAM_VALUE.BITSLIP_TIMEOUT { PARAM_VALUE.BITSLIP_TIMEOUT } {
	# Procedure called to update BITSLIP_TIMEOUT when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.BITSLIP_TIMEOUT { PARAM_VALUE.BITSLIP_TIMEOUT } {
	# Procedure called to validate BITSLIP_TIMEOUT
	return true
}

proc update_PARAM_VALUE.DA_2_INVERT { PARAM_VALUE.DA_2_INVERT } {
	# Procedure called to update DA_2_INVERT when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.DA_2_INVERT { PARAM_VALUE.DA_2_INVERT } {
	# Procedure called to validate DA_2_INVERT
	return true
}

proc update_PARAM_VALUE.DA_INVERT { PARAM_VALUE.DA_INVERT } {
	# Procedure called to update DA_INVERT when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.DA_INVERT { PARAM_VALUE.DA_INVERT } {
	# Procedure called to validate DA_INVERT
	return true
}

proc update_PARAM_VALUE.DB_2_INVERT { PARAM_VALUE.DB_2_INVERT } {
	# Procedure called to update DB_2_INVERT when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.DB_2_INVERT { PARAM_VALUE.DB_2_INVERT } {
	# Procedure called to validate DB_2_INVERT
	return true
}

proc update_PARAM_VALUE.DB_INVERT { PARAM_VALUE.DB_INVERT } {
	# Procedure called to update DB_INVERT when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.DB_INVERT { PARAM_VALUE.DB_INVERT } {
	# Procedure called to validate DB_INVERT
	return true
}

proc update_PARAM_VALUE.FRAME_INVERT { PARAM_VALUE.FRAME_INVERT } {
	# Procedure called to update FRAME_INVERT when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.FRAME_INVERT { PARAM_VALUE.FRAME_INVERT } {
	# Procedure called to validate FRAME_INVERT
	return true
}

proc update_PARAM_VALUE.C_adc_data_TDATA_WIDTH { PARAM_VALUE.C_adc_data_TDATA_WIDTH } {
	# Procedure called to update C_adc_data_TDATA_WIDTH when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.C_adc_data_TDATA_WIDTH { PARAM_VALUE.C_adc_data_TDATA_WIDTH } {
	# Procedure called to validate C_adc_data_TDATA_WIDTH
	return true
}

proc update_PARAM_VALUE.C_adc_data_START_COUNT { PARAM_VALUE.C_adc_data_START_COUNT } {
	# Procedure called to update C_adc_data_START_COUNT when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.C_adc_data_START_COUNT { PARAM_VALUE.C_adc_data_START_COUNT } {
	# Procedure called to validate C_adc_data_START_COUNT
	return true
}


proc update_MODELPARAM_VALUE.C_adc_data_TDATA_WIDTH { MODELPARAM_VALUE.C_adc_data_TDATA_WIDTH PARAM_VALUE.C_adc_data_TDATA_WIDTH } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.C_adc_data_TDATA_WIDTH}] ${MODELPARAM_VALUE.C_adc_data_TDATA_WIDTH}
}

proc update_MODELPARAM_VALUE.C_adc_data_START_COUNT { MODELPARAM_VALUE.C_adc_data_START_COUNT PARAM_VALUE.C_adc_data_START_COUNT } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.C_adc_data_START_COUNT}] ${MODELPARAM_VALUE.C_adc_data_START_COUNT}
}

proc update_MODELPARAM_VALUE.BITSLIP_TIMEOUT { MODELPARAM_VALUE.BITSLIP_TIMEOUT PARAM_VALUE.BITSLIP_TIMEOUT } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.BITSLIP_TIMEOUT}] ${MODELPARAM_VALUE.BITSLIP_TIMEOUT}
}

proc update_MODELPARAM_VALUE.DA_INVERT { MODELPARAM_VALUE.DA_INVERT PARAM_VALUE.DA_INVERT } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.DA_INVERT}] ${MODELPARAM_VALUE.DA_INVERT}
}

proc update_MODELPARAM_VALUE.DB_INVERT { MODELPARAM_VALUE.DB_INVERT PARAM_VALUE.DB_INVERT } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.DB_INVERT}] ${MODELPARAM_VALUE.DB_INVERT}
}

proc update_MODELPARAM_VALUE.FRAME_INVERT { MODELPARAM_VALUE.FRAME_INVERT PARAM_VALUE.FRAME_INVERT } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.FRAME_INVERT}] ${MODELPARAM_VALUE.FRAME_INVERT}
}

proc update_MODELPARAM_VALUE.DA_2_INVERT { MODELPARAM_VALUE.DA_2_INVERT PARAM_VALUE.DA_2_INVERT } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.DA_2_INVERT}] ${MODELPARAM_VALUE.DA_2_INVERT}
}

proc update_MODELPARAM_VALUE.DB_2_INVERT { MODELPARAM_VALUE.DB_2_INVERT PARAM_VALUE.DB_2_INVERT } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.DB_2_INVERT}] ${MODELPARAM_VALUE.DB_2_INVERT}
}

