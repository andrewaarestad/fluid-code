include common.mk

######################################################################
## Outputs
PROJECT := fluid_bringup
BUILD_DIR := ./build
TARGET := $(BUILD_DIR)/$(PROJECT).elf

######################################################################
## Defines compilers
CC := mb-gcc
C++ := mb-g++

######################################################################
## Creates source definitions

SRC_DIR := ./src

# C
C_SRCS := $(shell find $(SRC_DIR) -name '*.c')
C_OBJS := $(C_SRCS:.c=.o)

# All sources and objects
SRCS += $(C_SRCS)
OBJS += $(C_OBJS)

######################################################################
## Includes

INC_DIRS := \
    ./include \
    ../../fluid_bsp/microblaze_0/include 

INC_DIR_FLAGS := $(addprefix -I, $(INC_DIRS))

INC_FLAGS += $(INC_DIR_FLAGS)

######################################################################
## Compilation flags

C_FLAGS += -mcpu=v9.5  -mhard-float -mlittle-endian -mno-xl-reorder -mno-xl-soft-mul -mxl-barrel-shift

######################################################################
## Linker flags

LIBS := -Wl,--start-group,-lxil,-lgcc,-lxilisf,-lc,--end-group

LINK_LIBS := \
    ../../fluid_bsp/microblaze_0/lib

LIB_FLAGS := $(addprefix -L, $(LINK_LIBS)) $(LIBS)

LINK_SCRIPT := ./linker/lscript.ld
SCRIPT_FLAGS := -Wl,-T -Wl,$(LINK_SCRIPT)

LINK_FLAGS := $(SCRIPT_FLAGS) $(LIB_FLAGS)

######################################################################
## Targets

.PHONY : all directories clean

all: $(TARGET)

host_all:
	gcc -o test host_src/host_main.c src/measurements/flow_math.c src/output/packets.c src/peripherals/adc.c src/peripherals/fifo.c src/peripherals/gpio.c src/measurements/measurement_controller.c src/peripherals/uart.c src/output/packet_encoder.c src/output/packet_decoder.c src/platform/platform.c src/peripherals/pulser.c src/peripherals/spi.c src/peripherals/timer.c src/output/output_enable.c src/output/output_controller.c src/output/packet_handler.c src/output/packet_handler.c src/state/meter_state.c -Iinclude -lm

$(TARGET): $(OBJS) $(LINK_SCRIPT) | directories
	$(call start_echo,"Linking $@")
	@$(CC) $(C_FLAGS) -o $@ $(OBJS) $(LINK_FLAGS)
	$(call success_echo,"Linked $@")

%.o: %.c
	$(call start_echo,"Building $<")
	@$(CC) -Wall -O0 -g3 -fmessage-length=0 $(INC_FLAGS) $(C_FLAGS) -c $< -o $@ 
	$(call success_echo,"Built $<")

directories:
	@mkdir -p $(BUILD_DIR)

clean:
	@rm -rf $(BUILD_DIR)
	@find . -name '*.o' -exec rm -f {} \;

