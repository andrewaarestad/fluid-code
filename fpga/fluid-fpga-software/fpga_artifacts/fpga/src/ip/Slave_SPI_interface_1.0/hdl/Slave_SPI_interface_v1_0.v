
`timescale 1 ns / 1 ps

module Slave_SPI_interface_v1_0 
  #(
    parameter TIMESTAMP_WIDTH = 40,
    parameter FLOW_WIDTH = 32,
    parameter TOTAL_FLOW_WIDTH = 40,
    parameter TEMPERATURE_WIDTH = 16,
    parameter MAG_WIDTH = 64

    )
   (
    
    // General system clock and rst
    input                             sys_clk,
    input                             sys_rst_n,
    
    // Slave SPI Interface
    input                             spi_clk,
    input                             spi_cs_n,
    input                             spi_mosi,
    output                            spi_miso,
    
    // Data Interface
    input [(TIMESTAMP_WIDTH - 1):0]   timestamp, // Seconds, 32 bits integer, 8 bits fraction
    input [(FLOW_WIDTH - 1):0]        flow_rate, // Gallons per Minute, 16 bits integer, 16 bits fraction
    input [(TOTAL_FLOW_WIDTH - 1):0]  total_flow, // Gallons, 24 bits integer, 16 bits fraction
    input [(TEMPERATURE_WIDTH - 1):0] temperature, // Location of peak signal
    input [(MAG_WIDTH - 1):0]         magnitude,        
    input                             data_latch
    
    );
   
   // Local Memory
   wire [TIMESTAMP_WIDTH + FLOW_WIDTH + TOTAL_FLOW_WIDTH + TEMPERATURE_WIDTH + MAG_WIDTH- 1:0] serialized_data;
   reg [TIMESTAMP_WIDTH + FLOW_WIDTH + TOTAL_FLOW_WIDTH + TEMPERATURE_WIDTH + MAG_WIDTH- 1:0]  latched_data;
   reg [TIMESTAMP_WIDTH + FLOW_WIDTH + TOTAL_FLOW_WIDTH + TEMPERATURE_WIDTH + MAG_WIDTH- 1:0]  update_data;
   
   // SPI Control
   reg 										    spi_rw_bit;
   reg [6:0] 									    spi_rw_address;  
   
   // Command byte
   localparam [6:0] COMMAND_ADDRESS = 7'd0;
   reg [7:0] 									    command_byte;

   // CDC register for data overwrite prevention bit
   reg [1:0] 									    dow_cdc;
   wire 									    dow_spi;
   wire 									    dow_sys;
   
   
   /*AUTOWIRE*/
   // Beginning of automatic wires (for undeclared instantiated-module outputs)
   wire [6:0]           address;                // From spi_intf of spi_interface.v
   wire                 address_valid;          // From spi_intf of spi_interface.v
   wire [7:0]           mosi_payload;           // From spi_intf of spi_interface.v
   wire                 mosi_payload_valid;     // From spi_intf of spi_interface.v
   wire                 rw_bit;                 // From spi_intf of spi_interface.v
   wire                 spi_clk_n;              // From spi_intf of spi_interface.v
   // End of automatics

   /*AUTOREGINPUT*/
   // Beginning of automatic reg inputs (for undeclared instantiated-module inputs)
   reg [7:0]            miso_payload;           // To spi_intf of spi_interface.v
   // End of automatics

   spi_interface spi_intf
     (
      /*AUTOINST*/
      // Outputs
      .spi_miso                         (spi_miso),
      .address                          (address[6:0]),
      .rw_bit                           (rw_bit),
      .address_valid                    (address_valid),
      .mosi_payload                     (mosi_payload[7:0]),
      .mosi_payload_valid               (mosi_payload_valid),
      .spi_clk_n                        (spi_clk_n),
      // Inputs
      .spi_clk                          (spi_clk),
      .spi_cs_n                         (spi_cs_n),
      .spi_mosi                         (spi_mosi),
      .miso_payload                     (miso_payload[7:0]));

   // Assigns data overwrite bit from spi
   assign dow_spi = command_byte[0];
   assign dow_sys = dow_cdc[1];

   always@( posedge sys_clk ) begin
      if( !sys_rst_n ) begin
	 /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         dow_cdc <= 2'h0;
         // End of automatics
      end
      else begin
	 dow_cdc[1] <= dow_cdc[0];
	 dow_cdc[0] <= dow_spi;
      end
   end
 

   // Serializes data into single vectory
   assign serialized_data[ 0 +: TIMESTAMP_WIDTH] = timestamp;
   assign serialized_data[TIMESTAMP_WIDTH +: FLOW_WIDTH] = flow_rate;
   assign serialized_data[TIMESTAMP_WIDTH + FLOW_WIDTH +: TOTAL_FLOW_WIDTH] = total_flow;
   assign serialized_data[TIMESTAMP_WIDTH + FLOW_WIDTH + TOTAL_FLOW_WIDTH +: TEMPERATURE_WIDTH] = temperature;
   assign serialized_data[TIMESTAMP_WIDTH + FLOW_WIDTH + TOTAL_FLOW_WIDTH + TEMPERATURE_WIDTH +: MAG_WIDTH] = magnitude;

   // Latches data with system clock
   always@( posedge sys_clk ) begin
      if( !sys_rst_n ) begin
	 /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         latched_data <= {(1+(TIMESTAMP_WIDTH+FLOW_WIDTH+TOTAL_FLOW_WIDTH+TEMPERATURE_WIDTH-1)){1'b0}};
         update_data <= {(1+(TIMESTAMP_WIDTH+FLOW_WIDTH+TOTAL_FLOW_WIDTH+TEMPERATURE_WIDTH-1)){1'b0}};
         // End of automatics
      end
      else begin
	 if( data_latch == 1'b1 ) begin
	    update_data <= serialized_data;
	 end
         if( dow_sys == 1'b0 ) begin
            latched_data <= update_data;
         end
      end
   end
   
   // Reads and writes command byte
   always@( posedge spi_clk_n ) begin

      // Latches Address and R/W (1 == Write, 0 == Read)
      if( address_valid == 1'b1 ) begin
	 spi_rw_bit <= rw_bit;
	 spi_rw_address <= address;
      end

   end

   // Routes read data to output
   always@(*) begin
      case(spi_rw_address)
	7'd0: miso_payload = command_byte;
	default: begin
	   miso_payload = latched_data[8 * (spi_rw_address - 1) +: 8];
	end
      endcase
   end
   
   // Routes write data
   always@( posedge spi_clk_n ) begin
      if( spi_rw_address == COMMAND_ADDRESS ) begin
	 if( mosi_payload_valid == 1'b1 ) begin
	    command_byte <= mosi_payload;
	 end
      end
   end
   
endmodule
