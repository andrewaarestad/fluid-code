# Sets workspace to software directory in output folder
sdk set_workspace ./

# Creates BSP project
sdk create_bsp_project -name fluid_bsp -hwproject fluid_hw_def -mss ./resources/system.mss


