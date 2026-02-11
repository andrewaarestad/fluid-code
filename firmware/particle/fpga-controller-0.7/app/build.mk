$(info build.mk:)
$(info SOURCE_PATH: $(SOURCE_PATH))
$(info USRSRC: $(USRSRC))
#
## Standard behavior must be included here
#INCLUDE_DIRS += $(SOURCE_PATH)/$(USRSRC)  # add user sources to include path
#CPPSRC += $(call target_files,$(USRSRC_SLASH),*.cpp)
#CSRC += $(call target_files,$(USRSRC_SLASH),*.c)
#
#APPSOURCES=$(call target_files,$(USRSRC_SLASH),*.cpp)
#APPSOURCES+=$(call target_files,$(USRSRC_SLASH),*.c)
#
## Custom stuff can be added here
#INCLUDE_DIRS += $(SOURCE_PATH)/inc
#INCLUDE_DIRS += $(SOURCE_PATH)/lib/HttpDownload
#INCLUDE_DIRS += $(SOURCE_PATH)/lib/SparkJson
#INCLUDE_DIRS += $(SOURCE_PATH)/lib/TlsTcpClient
##INCLUDE_DIRS += $(SOURCE_PATH)/lib/tropicssl/include
#
#$(info INCLUDE_DIRS: $(INCLUDE_DIRS))
#$(info CPPSRC: $(CPPSRC))
#$(info CSRC: $(CSRC))
#$(info APPSOURCES: $(APPSOURCES))

CPPSRC += $(call target_files,,*.cpp)
CSRC += $(call target_files,,*.c)
#APPSOURCES=$(call target_files,$(USRSRC_SLASH),*.cpp)
#APPSOURCES+=$(call target_files,$(USRSRC_SLASH),*.c)
# Custom stuff can be added here
INCLUDE_DIRS += $(SOURCE_PATH)
INCLUDE_DIRS += $(SOURCE_PATH)/inc
INCLUDE_DIRS += $(SOURCE_PATH)/lib/HttpDownload
INCLUDE_DIRS += $(SOURCE_PATH)/lib/SparkJson
INCLUDE_DIRS += $(SOURCE_PATH)/lib/SerialBufferRK
INCLUDE_DIRS += $(SOURCE_PATH)/lib/fbsp/c/inc


$(info INCLUDE_DIRS: $(INCLUDE_DIRS))
$(info CPPSRC: $(CPPSRC))
$(info CSRC: $(CSRC))
$(info APPSOURCES: $(APPSOURCES))