# Sets workspace to software directory in output folder
sdk set_workspace ./

# Creates hardware definition project
sdk create_hw_project -name fluid_hw_def -hwspec ./fpga_artifacts/artifacts/hw_def/fluid_bd_wrapper.hdf

