#Date: 09/17/18
#Version: 2.0
#Script Creator: Toua Vang
#Contact: toua@lab651.com

import pexpect 
import pexpect.popen_spawn
#import msvcrt
import csv
import datetime
import sys
import time
import shlex, subprocess

#variables
fpga_navigate = "cd fluid/fluid-fpga-release/pre-ota/2018_08_09"
fpga_load = "program_flash -f ./fluid_bringup.mcs -offset 0 -flash_type n25q128-3.3v-spi-x1_x2_x4 -verify -cable type xilinx_tcf url TCP:127.0.0.1:3121"
fpga_success = "Flash Operation Successful"
fpga_error = "control transfer resulted in error LIBUSB_ERROR_TIMEOUT"
fpga_fail = "ERROR: Flash Operation Failed"
p1_dfu = "particle serial flash p1049dfu.bin"
p1_update = "particle update"
p1_serial = "particle serial identify"

#bool values
fpga_bool = False
p1_bool = False

#intro information
print(
'''
For Hardware, make sre you have the following connected:
	- Fluid V3 board
	- Xilinx Platform Cable ii w/ JTAG (J1)
	- USB JTAG (J4)
	- Outlet adapter to power cord to Fluid V3 board
For VirtualBox, ensure you have the following USB filters:
	- Xilinx, Inc
	- XILINX
	- Particle P1
For Linux Python, make sure you have:
	- Python 3
	- Pexpect (may need to install pip)
For Linux, ensure you have:
	- Terminal emulator (optional)
For Particle, ensure you have the following:
	- Minimum Particle CLI version 1.32.1 (This will get you firmware v0.7.0)
	- (You may need to set permissions for the serial_port.)

Script process:
	- Program FPGA
		* Attempt run program
		* Repeat if fail
		* Fail if too many repeats
	- Program P1
		* Program DFU firmware
		* Update from 0.4.9 to 0.7.0
		* Program Fluid app firmware
		* Check firmware and ID
	- Save data to CSV file
		* FPGA result
		* P1 results (firmware version, app firmware, and device ID)
		* AN and DIG board ID
		* LED result (user input)
''')

	
#main loop
while True:	
	#############################
	### update the fpga first ###
	#############################

	#open a new terminal and navigate to folder
	fpga = pexpect.spawn('/bin/bash')
	fpga.sendline(fpga_navigate)
	#run the cmd
	fpga.sendline(fpga_load)
	print("Running FPGA programming...")
	fpga_counter = 0
	#while the device is being programmed
	#This is built this way due to the unpredictability of programming the fpga..
	#Test results vary depending on if the Xilinx Platform Cable ii is on to 
	#varying attempts to re-run the programming successfully after 2-5 times
	while fpga_counter < 5:
		#bring byte value to a variable
		fpgavalue = fpga.readline()
		#convert to string
		fpga_info = str(fpgavalue, 'utf-8')
		#if successful, get out of loop
		if(fpga_info == fpga_success):
			fpga_bool = True
			break
		#if it has failed or error, try again and add a counter value
		elif(fpga_info == fpga_error or fpga_info == fpga_fail):
			fpga.sendline(fpga_load)
			fpga_counter = fpga_counter + 1
		#if it has failed more than 5 times, then count it as failed programming
		if(fpga_counter == 5):
			break
	#close out of the terminal
	fpga.close()

	############################
	### update the P1 second ###
	############################

	#update a firmware that will automatically put the device into dfu-mode
	p1 = pexpect.spawn(p1_dfu)
	#wait for cli to be ready
	p1.expect("? Press ENTER when your device is blinking BLUE", timeout = 10)
	#auto send an ENTER KEY
	p1.sendline()

	#wait 5 seconds to check dfu firmware successfully loaded
	time.sleep(5)

	#check if it successfully flashed
	p1.expect("Flash success!", timeout = 5)

	#wait another 5 seconds before updating the device
	time.sleep(5)

	#begin update process

	#input("Press Enter when device in DFU mode")
	#def wait():
	#	msvcrt.getch()
		
	print("Running particle update...")
	p1.sendline(p1_dfu)
	
	#notify user of what to do next
	print(
'''
Device is updating... Process takes approximately 50 seconds... 
''')
	#await user input to continue running script
	#input("Press Enter when the device is in listening mode")
	#def wait():
	#	msvcrt.getch()
	
	#run the serial identify process
	print("Running serial identify...")
	p1.sendline(p1_serial)
	#bring byte value to a variable
	c = p1.readline()
	#convert to string
	parseid = str(p1value, 'utf-8')
	print(parseid)
	
	#get timestamp
	ts = time.time()
	#format the date and time properly
	dt = datetime.datetime.fromtimestamp(ts).strftime('%Y-%m-%d %H:%M:%S')
	
	#open file
	with open('csvfile.csv', 'a+', newline='') as csvfile:
		#write no id
		datawrite = csv.writer(csvfile, delimiter = ',', quotechar=' ', quoting=csv.QUOTE_NONNUMERIC)

		#enter the FPGA result
		if(fpga_bool):
			datawrite.writerow(['Sucess', dt])
		else:
			datawrite.writerow(['Fail', dt])

		#if serial port wasn't receieved 
		if('Could not identify device: No serial port identified' in parseid):
			print("no id")
			datawrite = csv.writer(csvfile, delimiter = ',', quotechar=' ', quoting=csv.QUOTE_NONNUMERIC)
			datawrite.writerow(['ID ERR', dt])
		#else if serial port was receieved 
		elif('Your device id is' in parseid):
			#firmware is not the latest (0.7.0)
			if('0.7.0' not in parseid):
				print("wrong firmware version")
				datawrite = csv.writer(csvfile, delimiter = ',', quotechar=' ', quoting=csv.QUOTE_NONNUMERIC)
				datawrite.writerow(['Wrong Firmware', dt])
			else:
				print("id obtained")
				#remove excessive string
				idline = parseid.replace('\nYour device id is ', '')
				idline = idline.replace('\nYour system firmware version is 0.7.0\n', '')
				print(idline)
				datawrite = csv.writer(csvfile, delimiter = ',', quotechar=' ', quoting=csv.QUOTE_NONNUMERIC)
				datawrite.writerow([idline, dt])
		#close file
		csvfile.close()

	# #notify user if loop or exit
	userexit = input(
'''
To exit type in \"exit\" and press the Enter key.
Else press the Enter key to continue updating devices.
''')
	if userexit == "exit":
		break