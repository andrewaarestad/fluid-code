`timescale 1 ns / 1 ps

module CDC_v1_0 #
  (
   parameter integer WIDTH = 1,
   parameter CDC_STAGES = 2
   
   )
   (
    
    input              domain2_clk,
    
    input [WIDTH-1:0]  domain1_data,
    output [WIDTH-1:0] domain2_data
    
    );
   
   reg [WIDTH-1:0]     cdc_stages [CDC_STAGES-1:0];
   integer             i;
   
   assign domain2_data = cdc_stages[CDC_STAGES-1];
   
   always@(posedge domain2_clk) begin
      cdc_stages[0] <= domain1_data;
      for( i = 0 ; i < CDC_STAGES - 1; i = i + 1) begin
         cdc_stages[i + 1] <= cdc_stages[i];
      end
   end 
   
endmodule
