proc build_fluid {} {
    
    # Creates project
    source tcl_scripts/fluid_fpga.tcl

    # Runs implementation
    puts "Starting implmentation..."
    launch_runs -jobs 8 impl_1 -to_step write_bitstream -verbose
    wait_on_run impl_1

    # Copies build artifacts
    set BUILD_DIR "./build"
    file mkdir $BUILD_DIR
    file mkdir ./$BUILD_DIR/hw_def 
    file copy -force ./project/project.runs/impl_1/fluid_bd_wrapper.sysdef ./$BUILD_DIR/hw_def/fluid_bd_wrapper.hdf
    file mkdir ./$BUILD_DIR/bit
    file copy -force ./project/project.runs/impl_1/fluid_bd_wrapper.bit ./$BUILD_DIR/bit/fluid_fpga.bit

    # Generates reports
    open_run impl_1
    set REPORT_DIR $BUILD_DIR/reports
    file mkdir $REPORT_DIR
    report_timing -nworst 10 -path_type full -file $REPORT_DIR/timing_report.rpt
    report_utilization -hierarchical -file $REPORT_DIR/utilization_report.rpt
    report_power -file $REPORT_DIR/power_report.rpt
    report_io -file $REPORT_DIR/io_report.rpt
    report_drc -file $REPORT_DIR/drc_report.rpt
    report_clocks -file $REPORT_DIR/clock_report.rpt
    report_datasheet -file $REPORT_DIR/datasheet_report.rpt
    report_control_sets -verbose -file $REPORT_DIR/control_set_report.rpt

}
