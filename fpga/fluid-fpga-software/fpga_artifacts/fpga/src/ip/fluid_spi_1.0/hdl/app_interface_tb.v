`timescale 1ns/1ps
module app_interface_tb();

   localparam TIMESTAMP_WIDTH = 40;
   localparam FLOW_WIDTH = 32;
   localparam TOTAL_FLOW_WIDTH = 40;
   localparam TEMPERATURE_WIDTH = 16;
   
					
   
   integer i;
   
   /*AUTOWIRE*/
   // Beginning of automatic wires (for undeclared instantiated-module outputs)
   wire			spi_miso;		// From uut of app_interface.v
   // End of automatics
   /*AUTOREGINPUT*/
   // Beginning of automatic reg inputs (for undeclared instantiated-module inputs)
   reg			data_latch;		// To uut of app_interface.v
   reg [(FLOW_WIDTH-1):0] flow_rate;		// To uut of app_interface.v
   reg			spi_clk;		// To uut of app_interface.v
   reg			spi_cs_n;		// To uut of app_interface.v
   reg			spi_mosi;		// To uut of app_interface.v
   reg			sys_clk;		// To uut of app_interface.v
   reg			sys_rst_n;		// To uut of app_interface.v
   reg [(TEMPERATURE_WIDTH-1):0] temperature;	// To uut of app_interface.v
   reg [(TIMESTAMP_WIDTH-1):0] timestamp;	// To uut of app_interface.v
   reg [(TOTAL_FLOW_WIDTH-1):0] total_flow;	// To uut of app_interface.v
   // End of automatics
   
   app_interface uut 
     (
      /*AUTOINST*/
      // Outputs
      .spi_miso				(spi_miso),
      // Inputs
      .sys_clk				(sys_clk),
      .sys_rst_n			(sys_rst_n),
      .spi_clk				(spi_clk),
      .spi_cs_n				(spi_cs_n),
      .spi_mosi				(spi_mosi),
      .timestamp			(timestamp[(TIMESTAMP_WIDTH-1):0]),
      .flow_rate			(flow_rate[(FLOW_WIDTH-1):0]),
      .total_flow			(total_flow[(TOTAL_FLOW_WIDTH-1):0]),
      .temperature			(temperature[(TEMPERATURE_WIDTH-1):0]),
      .data_latch			(data_latch));


   always #10 sys_clk = !sys_clk;
   

initial begin

   spi_clk = 0;
   spi_cs_n = 1;
   spi_mosi = 1;
   sys_clk = 0;
   
   timestamp = 16'h55aa;
   flow_rate = 32'hffff;
   
   #10
     sys_rst_n = 0;
   spi_cs_n = 0;
   #10
     spi_cs_n = 1;
   #40
     spi_cs_n = 0;
   sys_rst_n = 1;

   #50
     data_latch = 1'b1;
   #50
     data_latch = 1'b0;
   
   #10
     for( i = 0 ; i < 8 ; i = i + 1) begin
	#10 spi_clk = 1;
	#10 spi_clk = 0;
	#10 spi_mosi = 0;
     end

   #10
     spi_mosi = 1;
   #20

     for( i = 0 ; i < 8 ; i = i + 1) begin
	#10 spi_clk = 1;
	#10 spi_clk = 0;
	#10 spi_mosi = 0;
     end
     

   #10 spi_cs_n = 1;
   #100 spi_cs_n = 0;
   #10
     for( i = 0 ; i < 8 ; i = i + 1) begin
	#10 spi_clk = 1;
	#10 spi_clk = 0;
	#10 spi_mosi = 0;
     end
     
     for( i = 0 ; i < 8 ; i = i + 1) begin
	#10 spi_clk = 1;
	#10 spi_clk = 0;
	#10 spi_mosi = 0;
     end

   
   #20 spi_cs_n = 1;

   #100 spi_cs_n = 0;
   #10
     for( i = 0 ; i < 8 ; i = i + 1) begin
	#10 spi_clk = 1;
	#10 spi_clk = 0;
	if( i == 6 )
	  #10 spi_mosi = 1;
	else
	  #10 spi_mosi = 0;
     end

   #5 spi_mosi = 0;
   
   
     for( i = 0 ; i < 8 ; i = i + 1) begin
	#10 spi_clk = 1;
	#10 spi_clk = 0;
	#10 spi_mosi = 0;
     end
   
   #20 spi_cs_n = 1;
   
end
   
endmodule // spi_interface_tb
