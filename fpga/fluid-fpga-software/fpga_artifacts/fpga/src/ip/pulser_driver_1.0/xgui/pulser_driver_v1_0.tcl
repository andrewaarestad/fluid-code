# Definitional proc to organize widgets for parameters.
proc init_gui { IPINST } {
  ipgui::add_param $IPINST -name "Component_Name"
  #Adding Page
  ipgui::add_page $IPINST -name "Page 0"

  ipgui::add_param $IPINST -name "DEFAULT_PHASE_STEP"
  ipgui::add_param $IPINST -name "DEFAULT_DURATION"
  ipgui::add_param $IPINST -name "ZERO_CYCLES"

}

proc update_PARAM_VALUE.DEFAULT_DURATION { PARAM_VALUE.DEFAULT_DURATION } {
	# Procedure called to update DEFAULT_DURATION when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.DEFAULT_DURATION { PARAM_VALUE.DEFAULT_DURATION } {
	# Procedure called to validate DEFAULT_DURATION
	return true
}

proc update_PARAM_VALUE.DEFAULT_PHASE_STEP { PARAM_VALUE.DEFAULT_PHASE_STEP } {
	# Procedure called to update DEFAULT_PHASE_STEP when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.DEFAULT_PHASE_STEP { PARAM_VALUE.DEFAULT_PHASE_STEP } {
	# Procedure called to validate DEFAULT_PHASE_STEP
	return true
}

proc update_PARAM_VALUE.ZERO_CYCLES { PARAM_VALUE.ZERO_CYCLES } {
	# Procedure called to update ZERO_CYCLES when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.ZERO_CYCLES { PARAM_VALUE.ZERO_CYCLES } {
	# Procedure called to validate ZERO_CYCLES
	return true
}


proc update_MODELPARAM_VALUE.DEFAULT_DURATION { MODELPARAM_VALUE.DEFAULT_DURATION PARAM_VALUE.DEFAULT_DURATION } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.DEFAULT_DURATION}] ${MODELPARAM_VALUE.DEFAULT_DURATION}
}

proc update_MODELPARAM_VALUE.DEFAULT_PHASE_STEP { MODELPARAM_VALUE.DEFAULT_PHASE_STEP PARAM_VALUE.DEFAULT_PHASE_STEP } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.DEFAULT_PHASE_STEP}] ${MODELPARAM_VALUE.DEFAULT_PHASE_STEP}
}

proc update_MODELPARAM_VALUE.ZERO_CYCLES { MODELPARAM_VALUE.ZERO_CYCLES PARAM_VALUE.ZERO_CYCLES } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.ZERO_CYCLES}] ${MODELPARAM_VALUE.ZERO_CYCLES}
}

