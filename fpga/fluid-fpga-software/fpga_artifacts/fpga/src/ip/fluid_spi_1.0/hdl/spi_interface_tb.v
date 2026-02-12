`timescale 1ns/1ps
module spi_interface_tb();

   integer i;
   
   /*AUTOWIRE*/
   // Beginning of automatic wires (for undeclared instantiated-module outputs)
   wire [6:0]		address;		// From uut of spi_interface.v
   wire			address_valid;		// From uut of spi_interface.v
   wire [7:0]		mosi_payload;		// From uut of spi_interface.v
   wire			mosi_payload_valid;	// From uut of spi_interface.v
   wire			spi_clk_n;		// From uut of spi_interface.v
   wire			spi_miso;		// From uut of spi_interface.v
   // End of automatics
   /*AUTOREGINPUT*/
   // Beginning of automatic reg inputs (for undeclared instantiated-module inputs)
   reg [7:0]		miso_payload;		// To uut of spi_interface.v
   reg			spi_clk;		// To uut of spi_interface.v
   reg			spi_cs_n;		// To uut of spi_interface.v
   reg			spi_mosi;		// To uut of spi_interface.v
   // End of automatics

   spi_interface uut 
     (
      /*AUTOINST*/
      // Outputs
      .spi_miso				(spi_miso),
      .address				(address[6:0]),
      .address_valid			(address_valid),
      .mosi_payload			(mosi_payload[7:0]),
      .mosi_payload_valid		(mosi_payload_valid),
      .spi_clk_n			(spi_clk_n),
      // Inputs
      .spi_clk				(spi_clk),
      .spi_cs_n				(spi_cs_n),
      .spi_mosi				(spi_mosi),
      .miso_payload			(miso_payload[7:0]));
   

initial begin

   miso_payload <= 8'h81;
   
   spi_clk = 0;
   spi_cs_n = 1;
   spi_mosi = 1;
   #10
     spi_cs_n = 0;
   #10
     spi_cs_n = 1;
   #40
     spi_cs_n = 0;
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
     

   #20 spi_cs_n = 1;
   

end
   
endmodule // spi_interface_tb
