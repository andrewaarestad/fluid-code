include common.mk

.PHONY: all

all: | directories
	$(call start_echo,"Starting FPGA Build")
	@echo 'source tcl_scripts/build_fluid.tcl; build_fluid' | vivado -mode tcl > ./logs/build_stdout.log 2> ./logs/build_stderr.log
	@sh -c 'mkdir -p ./build/ila; cp -f project/project.runs/impl_1/*.ltx ./build/ila/ || :'
	$(call success_echo,"Finished FPGA Build")

directories:
	@mkdir -p logs
