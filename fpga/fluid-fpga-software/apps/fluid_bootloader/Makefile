include common.mk

######################################################################
## Outputs
PROJECT := fluid_bootloader
BUILD_DIR := ./build
TARGET := $(BUILD_DIR)/$(PROJECT).elf

######################################################################
## Configuration
BOOTADDRESS := 0x230000

######################################################################
## Defines compilers
CC := mb-gcc
C++ := mb-g++

######################################################################
## Creates source definitions

SRC_DIR := ./src
LIB_DIR := ./lib

# C
C_SRCS := $(shell find $(SRC_DIR) $(LIB_DIR) -name '*.c')
C_OBJS := $(C_SRCS:.c=.o)

# All sources and objects
SRCS += $(C_SRCS)
OBJS += $(C_OBJS)

######################################################################
## Includes

INC_DIRS := \
    ./include \
    ./lib/fbsp/c/inc \
    ../../fluid_bsp/microblaze_0/include 

INC_DIR_FLAGS := $(addprefix -I, $(INC_DIRS))

INC_FLAGS += $(INC_DIR_FLAGS)

######################################################################
## Compilation flags

C_FLAGS += -mlittle-endian -mcpu=v9.5 -mxl-soft-mul -DBOOT_ADDRESS=$(BOOTADDRESS)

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
