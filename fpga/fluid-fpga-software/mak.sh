#!/bin/bash
make -C apps/fluid_bootloader clean
make -C apps/fluid_bringup clean
make program

