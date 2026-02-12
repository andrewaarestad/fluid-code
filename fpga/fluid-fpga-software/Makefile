include common.mk

######################################################################
## Repo info
ROOT_DIR := $(shell pwd)
BUILD_DIR := ./build

######################################################################
## FPGA Artifacts
ARTIFACT_DIR := fpga_artifacts/artifacts/hw_def
ARTIFACTS := $(ARTIFACT_DIR)/fluid_bd_wrapper.hdf

######################################################################
## Hardware Definition
HW_DEF_DIR := $(ROOT_DIR)/fluid_hw_def
HW_DEF := $(HW_DEF_DIR)/system.hdf
MMI := $(HW_DEF_DIR)/fluid_bd_wrapper.mmi
BIT := $(HW_DEF_DIR)/fluid_bd_wrapper.bit

######################################################################
## BSP
BSP_DIR := ./fluid_bsp
BSP := $(BSP_DIR)/system.mss

######################################################################
## Build Outputs

BIT_OUT_DIR := $(BUILD_DIR)/bit
BIT_OUT_QSPI := $(BIT_OUT_DIR)/fluid_qspi.bit
BIT_OUT_SSERIAL := $(BIT_OUT_DIR)/fluid_sserial.bit

######################################################################
## Programming settings
FLASH_PART  := n25q128-3.3v-spi-x1_x2_x4
JTAG_SERVER := 127.0.0.1:3121

######################################################################
## Apps

APP_DIR := $(ROOT_DIR)/apps

# Bootloader

BOOTADDRESS = 0x240000
BOOTLOADER_TARGET := fluid_bootloader
BOOTLOADER_DIR := $(APP_DIR)/$(BOOTLOADER_TARGET)
BOOTLOADER_BUILD_TARGET := $(BOOTLOADER_DIR)/build/$(BOOTLOADER_TARGET).elf
BOOTLOADER_TOP_DIR := $(BUILD_DIR)/bootloader
BOOTLOADER_TOP_TARGET := $(BOOTLOADER_TOP_DIR)/$(BOOTLOADER_TARGET).elf


# Bringup QSPI
BRINGUP_TARGET := fluid_bringup
BRINGUP_DIR := $(APP_DIR)/$(BRINGUP_TARGET)
BRINGUP_BUILD_TARGET := $(BRINGUP_DIR)/build/$(BRINGUP_TARGET).elf
BRINGUP_TOP_DIR := $(BUILD_DIR)/bringup
BRINGUP_TOP_TARGET := $(BRINGUP_TOP_DIR)/$(BRINGUP_TARGET).elf
BRINGUP_TOP_SREC := $(BRINGUP_TOP_DIR)/$(BRINGUP_TARGET).srec

# Distribution
BRINGUP_TOP_MCS := $(BRINGUP_TOP_DIR)/$(BRINGUP_TARGET).mcs
BRINGUP_TOP_BIN := $(BRINGUP_TOP_DIR)/$(BRINGUP_TARGET).bin

######################################################################
## TCL Scripts
TCL_DIR := ./tcl_scripts
HW_DEF_TCL := $(TCL_DIR)/hw_def_gen.tcl
BSP_GEN := $(TCL_DIR)/bsp_gen.tcl

.PHONY: all clean bootloader qspi

all: bootloader_mcs




$(BSP): $(ARTIFACTS) | directories
	$(call start_echo, "Building HW Def and BSP")
	@rm -rf .metadata .Xil
	@rm -rf $(BSP_DIR)
	@rm -rf $(HW_DEF_DIR)
	@xsdk -batch $(HW_DEF_TCL) > ./logs/bsp_stdout.log 2> ./logs/bsp_stderr.log
	@xsdk -batch $(BSP_GEN) >> ./logs/bsp_stdout.log 2>> ./logs/bsp_stderr.log
	make -C $(BSP_DIR)
	$(call success_echo,"Built HW Def and BSP")

######################################################################
## Bootloader QSPI

bootloader_mcs: fluid_qspi.mcs

bootloader_qspi_bit: $(BIT_OUT_QSPI)

bootloader_qspi_app: $(BOOTLOADER_TOP_TARGET)


$(BIT_OUT_QSPI):  $(ARTIFACTS) | bootloader_qspi_app
	$(call start_echo, "Building bootloader bit file")
	$(eval PROC := $(shell sed -n "s/<Processor.*InstPath=\"\\(.*\\)\"./\1/p" $(MMI)))
	@mkdir -p $(BIT_OUT_DIR)
	@updatemem -force -meminfo $(MMI) -bit  $(BIT) -data ./apps/fluid_bootloader/build/fluid_bootloader.elf -proc $(PROC) -out $(BIT_OUT_QSPI) 
	$(call success_echo,"Built bootloader bit file")

$(BOOTLOADER_BUILD_TARGET): $(BSP)
	$(call start_echo, "Building bootloader app")
	make -C $(BOOTLOADER_DIR) BOOTADDRESS=$(BOOTADDRESS)
	$(call success_echo, "Built bootloader app")

$(BOOTLOADER_TOP_TARGET): $(BOOTLOADER_BUILD_TARGET)
	$(call start_echo, "Copying bootloader app")
	@mkdir -p $(BOOTLOADER_TOP_DIR)
	@cp -f $< $@
	$(call success_echo, "Copied bootloader app")



######################################################################
## Bringup App

bringup: $(BRINGUP_TOP_TARGET)

$(BRINGUP_BUILD_TARGET): $(BSP)
	$(call start_echo, "Building bringup app")
	make -C $(BRINGUP_DIR) 
	$(call success_echo, "Built bringup app")

$(BRINGUP_TOP_TARGET): $(BRINGUP_BUILD_TARGET)
	$(call start_echo, "Copying bringup app")
	@mkdir -p $(BRINGUP_TOP_DIR)
	@cp -f $< $@
	$(call success_echo, "Copied bringup app")

bringup_nand: $(BRINGUP_TOP_MCS)

$(BRINGUP_TOP_SREC): $(BRINGUP_TOP_TARGET)
	$(call start_echo,"Creating SREC file")
	mb-objcopy -O srec $(BRINGUP_TOP_TARGET) $(BRINGUP_TOP_SREC)
	$(call success_echo,"Created SREC file")





######################################################################
## Distribution

fluid_qspi.mcs: | bootloader_qspi_bit
	echo 'write_cfgmem -force -format mcs -interface spix4 -size 16 -loadbit "up 0x0 ./build/bit/fluid_qspi.bit" -file fluid_qspi.mcs' | vivado -mode tcl

$(BRINGUP_TOP_MCS): $(BIT_OUT) $(BRINGUP_TOP_SREC)
	$(call start_echo, "Creating $@")
	echo 'write_cfgmem -force -format mcs -interface spix4 -size 16 -loadbit "up 0x0 ./build/bit/fluid_qspi.bit" -loaddata "up $(BOOTADDRESS) $(BRINGUP_TOP_SREC)" -file $(BRINGUP_TOP_MCS)' | vivado -mode tcl
	$(call success_echo, "Created $@")

image: $(BOOTLOADER_TOP_TARGET)

srec: $(BRINGUP_TOP_SREC)

qspi: $(BRINGUP_TOP_MCS)

ota_binary: $(BIT_OUT) $(BRINGUP_TOP_SREC)
	$(call start_echo, "Creating $@")
	echo 'write_cfgmem -force -format bin -interface SERIALx1 -size 16 -loadbit "up 0x0 ./build/bit/fluid_sserial.bit" -loaddata "up $(BOOTADDRESS) $(BRINGUP_TOP_SREC)" -file $(BRINGUP_TOP_BIN)' | vivado -mode tcl
	$(call success_echo, "Created $@")

program: bringup_nand
	program_flash -f $(BRINGUP_TOP_MCS) -offset 0 -flash_type ${FLASH_PART} -verify -cable type xilinx_tcf url TCP:$(JTAG_SERVER)

directories:
	@mkdir -p ./logs
	@mkdir -p $(BUILD_DIR)

clean:
	@rm -rf .metadata .Xil
	@rm -rf $(BSP_DIR)
	@rm -rf $(HW_DEF_DIR)
	@rm -rf ./logs



