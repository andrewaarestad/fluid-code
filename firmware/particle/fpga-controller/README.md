# FLUID FPGA Controller

This firmware for the Particle P1 controls the FLUID FPGA and uploads flow data to the cloud.

### Setup

* Install the Particle local toolchain: https://docs.particle.io/faq/particle-tools/local-build/core/#download-the-gcc-arm-toolchain-mac
* Install dfu-util: `brew install dfu-util`
* Clone this repository if you haven't already
* In the root folder of your cloned repository, clone the Particle system firmware: 
```
git clone https://github.com/particle-iot/firmware.git system
cd system
git checkout release/stable
```

## Build

* From the root folder of your repository, run the makefile, being sure to set environment variables appropriately, e.g.:
	* `APPDIR=./app PLATFORM=P1 TARGETBIN=app.bin FIRMWARE=./system MAKEOPTS=program-dfu make all`
* The `MAKEOPTS` above will attempt to flash the built binaries over DFU.  Put the FLUID board into DFU mode by holding down the setup button while power cycling (button closest to USB port) and continue to hold until the LED flashes yellow.
* To flash a previously-built binary, use the Particle CLI (`npm i -g particle-cli`): `particle flash --usb app.bin`

