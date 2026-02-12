Date: 10-04-18
Creator: Toua Vang
Contact: toua@lab651.com

Install Instructions:
- Extract the Ubuntu image and run it, folder will be on the Desktop already
- Open up 2018_08_09 folder
- Navigate to POL2.0 folder
- Open a terminal there
- Run "./script.sh"

LINUX Settings:
- YOU HAVE TO HAVE THE FOLLOWING USB NAMES FILTERED OR ELSE THE SCRIPT WILL NOT WORK:
	~ In the VM Box, go to Devices > USB Settings > Add FILTERED
		* Xilinx, Inc
		* XILINX
		* Particle P1
		* Particle P1 DFU Mode
	~ This will ensure when the FPGA/P1 reboots it'll auto-connect to the Linux OS

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Script Description:
- The script will take you through a 5 step process:
	1 ~ Get Board info
		* Will ask to start
		* Will ask for a digital serial #
	2 ~ Program the FPGA
		* It will attempt 5 times before failing
	3 ~ Program the Particle P1
		* First program will throw it into DFU mode
		* Second program will update the device
		* Third program will return the device to Listening mode
		* Fourth program will get the device ID and firmware version
		* Fifth program will upload the FLUID firmware
		* Any failure along the way will not run the remaining programing steps.
	4 ~ Get LED/FPGA status
		* Will ask user to select if LED and FPGA data is showing
	5 ~ Save the data into a CSV file
		* Save Order: Digital Serial ID, FPGA programmed, P1 programmed, P1 ID, P1 firmware version, LED visible, FPGA visible, Timestamp
		* Save type: It will save the digital serial id, id and firmware version. The rest will show true or false.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Script Addition:
- Added the FPGA programming
- Moved from python to bash
- Added an automated process for programming the particle device
- Added user input for LED and FPGA status

Script Removal:
- Removed the firmware error (simplified)

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Script Test Results:
- The test script has roughly a 50% success rate
	~ This is mainly due to the FPGA programming failing to recognize the cable
		* To remedy this, it helps to attempt to run it manually w/ the cmd code to "boot up" the xilinx box first.
	~ The other may be complicated if the P1 is stopped half-way in being programmed, thus then will need to be programmed manually
	~ Due to inconsistency in the Linux RECOGNIZING the xilinx box, it would fail and programming would be done manually
- If you have the correct Vivado w/ Xilinx SDK, you can program the devices via Windows
	~ This was the primary method for programming based on 3 things:
		* Linux OS didn't recognize the xilinx box
		* FPGA and P1 programming was done in parallel (another finding!)
		* Due to Main OS vs Virtual OS, FPGA programming finished programing on average 2 minutes faster