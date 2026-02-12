# Definitional proc to organize widgets for parameters.
proc init_gui { IPINST } {
  ipgui::add_param $IPINST -name "Component_Name"
  #Adding Page
  ipgui::add_page $IPINST -name "Page 0"


}

proc update_PARAM_VALUE.FLOW_WIDTH { PARAM_VALUE.FLOW_WIDTH } {
	# Procedure called to update FLOW_WIDTH when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.FLOW_WIDTH { PARAM_VALUE.FLOW_WIDTH } {
	# Procedure called to validate FLOW_WIDTH
	return true
}

proc update_PARAM_VALUE.MAG_WIDTH { PARAM_VALUE.MAG_WIDTH } {
	# Procedure called to update MAG_WIDTH when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.MAG_WIDTH { PARAM_VALUE.MAG_WIDTH } {
	# Procedure called to validate MAG_WIDTH
	return true
}

proc update_PARAM_VALUE.TEMPERATURE_WIDTH { PARAM_VALUE.TEMPERATURE_WIDTH } {
	# Procedure called to update TEMPERATURE_WIDTH when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.TEMPERATURE_WIDTH { PARAM_VALUE.TEMPERATURE_WIDTH } {
	# Procedure called to validate TEMPERATURE_WIDTH
	return true
}

proc update_PARAM_VALUE.TIMESTAMP_WIDTH { PARAM_VALUE.TIMESTAMP_WIDTH } {
	# Procedure called to update TIMESTAMP_WIDTH when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.TIMESTAMP_WIDTH { PARAM_VALUE.TIMESTAMP_WIDTH } {
	# Procedure called to validate TIMESTAMP_WIDTH
	return true
}

proc update_PARAM_VALUE.TOTAL_FLOW_WIDTH { PARAM_VALUE.TOTAL_FLOW_WIDTH } {
	# Procedure called to update TOTAL_FLOW_WIDTH when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.TOTAL_FLOW_WIDTH { PARAM_VALUE.TOTAL_FLOW_WIDTH } {
	# Procedure called to validate TOTAL_FLOW_WIDTH
	return true
}


proc update_MODELPARAM_VALUE.TIMESTAMP_WIDTH { MODELPARAM_VALUE.TIMESTAMP_WIDTH PARAM_VALUE.TIMESTAMP_WIDTH } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.TIMESTAMP_WIDTH}] ${MODELPARAM_VALUE.TIMESTAMP_WIDTH}
}

proc update_MODELPARAM_VALUE.FLOW_WIDTH { MODELPARAM_VALUE.FLOW_WIDTH PARAM_VALUE.FLOW_WIDTH } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.FLOW_WIDTH}] ${MODELPARAM_VALUE.FLOW_WIDTH}
}

proc update_MODELPARAM_VALUE.TOTAL_FLOW_WIDTH { MODELPARAM_VALUE.TOTAL_FLOW_WIDTH PARAM_VALUE.TOTAL_FLOW_WIDTH } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.TOTAL_FLOW_WIDTH}] ${MODELPARAM_VALUE.TOTAL_FLOW_WIDTH}
}

proc update_MODELPARAM_VALUE.TEMPERATURE_WIDTH { MODELPARAM_VALUE.TEMPERATURE_WIDTH PARAM_VALUE.TEMPERATURE_WIDTH } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.TEMPERATURE_WIDTH}] ${MODELPARAM_VALUE.TEMPERATURE_WIDTH}
}

proc update_MODELPARAM_VALUE.MAG_WIDTH { MODELPARAM_VALUE.MAG_WIDTH PARAM_VALUE.MAG_WIDTH } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.MAG_WIDTH}] ${MODELPARAM_VALUE.MAG_WIDTH}
}

