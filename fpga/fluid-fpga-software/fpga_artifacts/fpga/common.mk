# Color definitions
black        := 0;30
dark_gray    := 1;30
blue         := 1;34
green        := 1;32
cyan         := 1;36
red          := 1;31
purple       := 1;35
brown        := 1;33
yellow       := 1;33
white        := 1;37

# Colored outputs
define blue_echo
	@echo -e "\e[${blue}m$(1)\e[0m"
endef

define green_echo
	@echo -e "\e[${green}m$(1)\e[0m"
endef

define cyan_echo
	@echo -e "\e[${cyan}m$(1)\e[0m"
endef

define red_echo
	@echo -e "\e[${red}m$(1)\e[0m"
endef

define purple_echo
	@echo -e "\e[${purple}m$(1)\e[0m"
endef

define brown_echo
	@echo -e "\e[${brown}m$(1)\e[0m"
endef

define yellow_echo
	@echo -e "\e[${yellow}m$(1)\e[0m"
endef

define white_echo
	@echo -e "\e[${white}m$(1)\e[0m"
endef

# Standard messages
define start_echo
	@echo -e "\e[${white}mAt `date "+%H:%M:%S.%N"`:\e[0m  \e[${blue}m$(1)\e[0m"
endef

define success_echo
	@echo -e "\e[${white}mAt `date "+%H:%M:%S.%N"`:\e[0m  \e[${green}m$(1)\e[0m"
endef
