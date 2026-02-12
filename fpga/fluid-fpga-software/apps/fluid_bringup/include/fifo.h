#ifndef _FLUID_FIFO_H_
#define _FLUID_FIFO_H_

void fifo_init();
void fifo_reset();

int fifo_get_channel_1_num_bytes();
int fifo_get_channel_2_num_bytes();

void fifo_read_channel_1(int *buffer);
void fifo_read_channel_2(int *buffer);

#endif
