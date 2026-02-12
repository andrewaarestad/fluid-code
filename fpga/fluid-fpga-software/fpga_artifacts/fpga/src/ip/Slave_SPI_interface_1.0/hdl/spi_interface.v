`timescale 1ns/1ps
module spi_interface
  (

   // Slave SPI Interface
   input 	spi_clk,
   input 	spi_cs_n,
   input 	spi_mosi,
   output reg 	spi_miso,
   
   // Command Address
   output [6:0] address,
   output 	rw_bit,
   output 	address_valid,
   
   // SPI Sending Payload
   input [7:0] 	miso_payload,
   
   // SPI Received Payload
   output [7:0] mosi_payload,
   output 	mosi_payload_valid,

   // Inverted SPI Clock to interface with storage
   output 	spi_clk_n
   
   );

   localparam [3:0] 
     COMMAND = 4'd0,
     WRITE = 4'd1,
     READ = 4'd2,
     DONE = 4'd15;
   
   reg [3:0] 	state, next_state;
   reg [7:0] 	duration, duration_n;
   
   reg [7:0] 	command_byte;
   reg [7:0] 	payload_byte;
   reg 		nd;
   
   assign address = command_byte[6:0];
   assign rw_bit = command_byte[7];
   
   assign address_valid = (duration == 7) && ((state == READ) || (state == WRITE)) ? 1'b1 : 1'b0;
   assign mosi_payload_valid = (state == DONE) ? nd : 1'b0;
   assign mosi_payload = payload_byte;
   assign spi_clk_n = !spi_clk;
   
   always@( posedge spi_clk or posedge spi_cs_n ) begin
      if( spi_cs_n ) begin
	 duration <= 8'd7;
	 /*AUTORESET*/
	 // Beginning of autoreset for uninitialized flops
	 state <= 4'h0;
	 // End of automatics
      end
      else begin
	if( duration == 0 ) begin
	   state <= next_state;
	   case(next_state)
	     COMMAND: duration <= 7;
	     WRITE: duration <= 7;
	     READ: duration <= 7;
	     default: duration <= 0;
	   endcase
	end
	else begin
	   duration <= duration - 1;
	end
      end
   end

   always@( posedge spi_clk ) begin
      case(state)
	COMMAND: begin
	   command_byte[7:1] <= command_byte[6:0];
	   command_byte[0] <= spi_mosi;
	   nd <= 1'b0;
	end
	WRITE: begin
	   payload_byte[7:1] <= payload_byte[6:0];
	   payload_byte[0] <= spi_mosi;
	   nd <= 1'b1;
	end
	READ: begin
	   nd <= 1'b0;
	end
      endcase
   end

   always@( negedge spi_clk ) begin
      duration_n <= duration;
   end

   always@( * ) begin
      case(state)
	READ: begin
	   spi_miso <= miso_payload[duration_n];
	end
	default: spi_miso <= miso_payload[0];
      endcase
   end
   
   always@(*) begin
      case(state)
	COMMAND: next_state = (command_byte[6] == 1'b1) ? WRITE : READ;
	WRITE: next_state = DONE;
	READ: next_state = DONE;
	default: next_state = DONE;
      endcase
   end
   
endmodule
