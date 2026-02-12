
* Start with a Ubuntu 16.04 system
* Download and install Vivado 2015.4 (Here's a link)
	* I installed in the /opt/Xilinx directory
* Add the following environment variables to your .bashrc script. (please edit the path if you installed into a different directory)
	* PATH=$PATH:/opt/Xilinx/Vivado/2015.4/bin
	* source /opt/Xilinx/Vivado/2015.4/settings64.sh
* Clone the FPGA software repo
* Update the submodules
	* git submodule update --init --recursive
* At this point you should be able to run `make` in the FPGA software repo and build the needed images.

If you run into issues here try executing some of the tools used in the Makefile from the command line directly to make sure you can find them

* program_flash --version


