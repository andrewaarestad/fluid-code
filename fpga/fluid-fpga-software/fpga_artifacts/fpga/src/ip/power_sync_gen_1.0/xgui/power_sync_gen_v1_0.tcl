# Definitional proc to organize widgets for parameters.
proc init_gui { IPINST } {
  ipgui::add_param $IPINST -name "Component_Name"
  #Adding Page
  ipgui::add_page $IPINST -name "Page 0"

  ipgui::add_param $IPINST -name "DEFAULT_HALF_CYCLE"

}

proc update_PARAM_VALUE.DEFAULT_HALF_CYCLE { PARAM_VALUE.DEFAULT_HALF_CYCLE } {
	# Procedure called to update DEFAULT_HALF_CYCLE when any of the dependent parameters in the arguments change
}

proc validate_PARAM_VALUE.DEFAULT_HALF_CYCLE { PARAM_VALUE.DEFAULT_HALF_CYCLE } {
	# Procedure called to validate DEFAULT_HALF_CYCLE
	return true
}


proc update_MODELPARAM_VALUE.DEFAULT_HALF_CYCLE { MODELPARAM_VALUE.DEFAULT_HALF_CYCLE PARAM_VALUE.DEFAULT_HALF_CYCLE } {
	# Procedure called to set VHDL generic/Verilog parameter value(s) based on TCL parameter value
	set_property value [get_property value ${PARAM_VALUE.DEFAULT_HALF_CYCLE}] ${MODELPARAM_VALUE.DEFAULT_HALF_CYCLE}
}

