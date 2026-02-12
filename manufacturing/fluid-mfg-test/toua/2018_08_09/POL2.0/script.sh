#!/bin/bash

#date: 10-04-2018
#version: 2
#creator: Toua Vang
#contact: toua@lab651.com

#variables
fpga_status=false
p1_status=false
fpga_data=false
led_status=false
an_serial_id=0
dig_serial_id=0
max_board_cnt=50
p1_id="0"
p1_version="0"
p1_data=""
p1_exit=false

#functions
timestamp() {
	#get timestamp
	date +"%T"
}

check_file() {
	#if the file doesn't exist, create one w/ the beginning variables
	if [ ! -f /results.CSV ]; then
		echo "digital serial id, xilinx programmed, p1 programmed, particle id, particle version, led visible, fpga data visible, timestamp" >> results.CSV
	fi
}

get_dig_id() {
	#NOTE: unsure how to do this part, may add this differently depending on how to test AN boards

	#get the digital serial id
	echo "Please enter the Digital Serial ID Number..."
	read userinput

	#if it doesn't match any of the commands, run until it does
	until [ "$userinput" -gt 0 ] && [ "$userinput" -lt "$max_board_cnt" ]; do
		echo "Number only, try again"
		read -s userinput	
	done

	#save serial number
	dig_serial_id=$userinput

	
}

get_an_id() {
	#get the analog serial id
	echo "Please enter the Analog Serial ID Number..."
	read userinput

	#if it doesn't match any of the commands, run until it does
	until [ "$userinput" -gt 0 ] && [ "$userinput" -lt "$max_board_cnt" ]; do
		echo "Number only, try again"
		read -s userinput	
	done

	#save serial number
	an_serial_id=$userinput
}

program_device() {
	echo "Programming the device, each try will take approxmiately 5-7 minutes..."
	
	sleep 1

	while [ "$fpga_status" = "false" ]; do
		#program the device
		fpga_status="$(program_flash -f ./fluid_bringup.mcs -offset 0 -flash_type n25q128-3.3v-spi-x1_x2_x4 -verify -cable type xilinx_tcf url TCP:127.0.0.1:3121)"

		echo "$fpga_status"

		if [ "$(echo $fpga_status | grep -o 'Flash Operation Successful!')" ]; then
			#program success
			echo "FPGA programming successful..."
			fpga_status=true
			break
		else
			fpga_status=false
			#program failed
			let "counter=counter+1"
			#debug: let you know the count
			echo "FPGA programming failed, trying again..."
			echo "Number of times attempted: $counter"
			#give a little time
			sleep 3
		fi

		#if attempts have been more than X times, set fpga programming as failure
		if [ "$counter" -eq 3 ]; then
			echo "Failed to program device after 3 times..."
			fpga_status=false
			break
		fi
	done
}

p1_dfu() {
	#upload a firmware that will put the device in dfu mode
	echo "Uploading DFU mode firmware"
	p1_data="$(echo | particle serial flash p1049dfu.bin)"	#p1 devices running 0.4.9
	#p1_data="$(echo | particle serial flash p1070dfu.bin)"	#p1 devices running 0.7.0 (test-debug)
	#p1_data="$(echo | particle serial flash p0070dfu.bin)"	#p0/photon device running 0.7.0 (test-debug)

	sleep 5

	#check pass or fail
	if [ "$(echo $p1_data | grep -o 'Flash success!')" ]; then
		p1_status=true
	else
		p1_status=false
		p1_exit=true
	fi

	#give time for USB to re-attach P1
	sleep 10
}

p1_update() {
	#update the device
	echo "Updating the device"
	p1_data="$(particle update)"

	sleep 5

	#check pass or fail
	if [ "$(echo $p1_data | grep -o 'System firmware update successfully completed')" ]; then
		p1_status=true
	else
		p1_status=false
		p1_exit=true
	fi

	#give time for USB to re-attach P1 (longer due to DFU mode)
	sleep 15
}

p1_listening() {
	#upload a firmware that will put the P1 into listening mode
	echo "Uploading listening mode firmware..."
	p1_data="$(particle flash --usb p1070lm.bin)"
	#p1_data="$(particle flash --usb p0070lm.bin)"	#p0/photon device running 0.7.0 (test-debug)
	
	sleep 5

	if [ "$(echo $p1_data | grep -o 'Flash success!')" ]; then
		p1_status=true
	else
		p1_status=false
		p1_exit=true
	fi

	#give time for USB to re-attach P1 (longer due to DFU mode)
	sleep 15
}

p1_getID() {
	#get particle id and firmware version
	echo "Getting serial and firmware version..."
	p1_data="$(particle serial identify)"

	sleep 5

	#get particle id version
	if [ "$(echo $p1_data | grep -o 'Your device id is')" ]; then
		#this searches within the string for a set length of charcter
		p1_id=${p1_data:(-62):24}
		#mark that getting the id was a success
		p1_status=true
	else
		p1_id="undefined"
		#mark that getting the id failed
		p1_status=false
		p1_exit=true
	fi

	sleep 5
}

p1_getVersion() {
	#get particle id and firmware version
	echo "Getting serial and firmware version..."
	p1_data="$(particle serial identify)"

	sleep 5

	#get firmware version
	if [ "$(echo $p1_data | grep -o 'Your system firmware version is')" ]; then
		#get the firmware from the output
		p1_version=${p1_data: -5}
		if [[ $p1_version == '0.7.0' ]]; then
			#mark that getting the version was a success
			p1_status=true
		else
			#mark that getting the version failed
			p1_status=false
		fi
	else
		p1_version="undefined"
		#mark that getting the id failed
		p1_status=false
		p1_exit=true
	fi

	#give time for USB to re-attach P1
	sleep 10
}

p1_fluid() {
	#push the fluid firmware code
	echo "Flashing fluid firmware..."
	p1_data="$(echo | particle serial flash app26.bin)"

	sleep 5

	echo "Currently the app26.bin requires a second reflash to properly work."


	#check pass or fail
	if [ "$(echo $p1_data | grep -o 'Flash success!')" ]; then
		p1_status=true
		p1_exit=true
	else
		p1_status=false
		p1_exit=true
	fi

	#give time for USB to re-attach P1
	sleep 15
}

led_fpga_data () {
	#let user know to check serial data
	echo "Check the serial data from P1 to see if the FPGA is transmitting data..."
	echo "See also if the P1 LED is still currently working..."
	echo "You may have to restart the device to see data come through..."

	#ask user about LED status/FPGA data
	echo "
	 Enter the number accordingly:
		1) If LED and FPGA data works
		2) If LED is working only
		3) If FPGA data is working only
		4) If neither LED or FPGA data is working"

	#-s == silent, -n 1 == end after one character
	read -n 1 userinput

	#if it doesn't match any of the commands, run until it does
	until [ "$userinput" -gt 0 ] && [ "$userinput" -lt 4 ]; do
		echo "Number only, try again"
		read -n 1 userinput	
	done

	case "$userinput" in
		1)	#LED and FPGA data are working
			led_status=true
			fpga_data=true
			;;
		2)	#only LED is working
			led_status=true
			;;
		3)	#only FPGA data is working
			fpga_data=true
			;;
		*)	#neither LED or FPGA data is working
			;;
	esac
}

#############
#			#
#			#
# MAIN CODE #
#			#
#			#
#############

#####################
#information to user#
#####################

echo "Starting script..."
echo "Make sure the JTAG for the FPGA and P1 are connected..."

###########################
#wait for user to be ready#
###########################

#notify user when program is ready
echo "Press 'enter' when ready to begin or 'x' to exit..."
#-s == silent, -n 1 == end after one character
read -s -n 1 userinput

#if it doesn't match any of the commands, run until it does
until [ "$userinput" == '' ] || [ "$userinput" == 'x' ]; do
	echo "Incorrect cmd, try again"
	read -s -n 1 userinput	
done

#continue programming
if [ "$userinput" == '' ]; then
	echo "Starting programming"
#exit the program
elif [ "$userinput" == 'x' ]; then
	echo "Exiting programming"
	exit 1
fi

##############
#get board id#
##############

#get digital serial id
get_dig_id
#get analog serial id
#get_an_id

##################
#programming fpga#
##################

#change the directory FROM POL2.0 folder 
cd ..

############
#check file#
############
#check to see if there is existing file
check_file

sleep 1

#start a counter
fpga_cnt=0

sleep 1

program_device

echo "exiting..."
exit 0

################
#programming p1#
################

#WORK AROUND: currently the fluid firmware will render the 
#P1 into a "undefined" state (ID and firmware version are "undefined").
#This doesn't stop the firmware from running (I think), however it does
#stop the serial identification. Thus this will run the identification
#before the code is uploaded. Kinda useless in the fact that it's uknown
#after; but until the firmware is fixed I'll leave this here. 

echo "P1 programming..."
p1_cnt=1
while true
do
	if [ $p1_exit = true ]; then
		echo "P1 done"
		break
	else
		echo "current count: $p1_cnt"
		case "$p1_cnt" in
		1)	#put device into dfu mode
			p1_dfu
			p1_cnt=$((p1_cnt+1))
			;;
		2)	#update device
			p1_update
			p1_cnt=$((p1_cnt+1))
			;;
		3)	#put device into listening mode
			p1_listening
			p1_cnt=$((p1_cnt+1))
			;;
		4)	#get particle id
			p1_getID
			p1_cnt=$((p1_cnt+1))
			;;
		5)	#get particle firmware version
			p1_getVersion
			p1_cnt=$((p1_cnt+1))
			;;
		6)	#upload fluid firmware
			p1_fluid
			p1_cnt=$((p1_cnt+1))
			;;
		*)	
			break
			;;
		esac
	fi
done

###################
#FPGA status & LED#
###################

#user input on led and fpga
if [ $fpga_status ] && [ $p1_status ]; then
	led_fpga_data
fi

#################
#writing to file#
#################

echo "Saving data into CSV format file"
timeend= timestamp
echo "$dig_serial_id, $fpga_status, $p1_status, $p1_id, $p1_version, $led_status, $fpga_data, $timeend" >> results.CSV

##################
#hardware changes#
##################

echo "You may now disconnect the JTAG connectors..."

##################
#continue or exit#
##################

#notify user when program is done
echo "Press 'enter' to program another or press 'x' to exit"
#-s == silent, -n 1 == end after one character
read -s -n 1 userinput

#if it doesn't match any of the commands, run until it does
until [ "$userinput" == '' ] || [ "$userinput" == 'x' ]; do
	echo "Incorrect cmd, try again"
	read -s -n 1 userinput	
done

#continue programming
if [ "$userinput" == '' ]; then
	echo "Restarting programming"
	exec "$script"
#exit the program
elif [ "$userinput" == 'x' ]; then
	echo "Exiting programming"
	exit 1
fi
