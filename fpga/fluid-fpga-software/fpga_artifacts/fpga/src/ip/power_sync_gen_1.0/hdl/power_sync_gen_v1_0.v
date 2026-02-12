
`timescale 1 ns / 1 ps

module power_sync_gen_v1_0 #
  (
   parameter [15:0] DEFAULT_HALF_CYCLE = 16'd60
   )   
   (
    input        clk,
    input        rst_n,
    
    input [15:0] half_cycle,
    input        half_cycle_we,
    
    output reg   sync_clk
    );
   
   reg [15:0]    cycle_counter, half_cycle_i;
  

   always@(posedge clk) begin
      if( !rst_n ) begin
         half_cycle_i <= DEFAULT_HALF_CYCLE;
      end
      else begin
         if( half_cycle_we == 1'b1 ) begin
            half_cycle_i <= half_cycle;
         end
      end
   end
   
   always@(posedge clk) begin
      if( !rst_n ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         cycle_counter <= 16'h0;
         sync_clk <= 1'h0;
         // End of automatics
      end
      else begin
         if(cycle_counter == 0) begin
            cycle_counter <= half_cycle_i;
            sync_clk <= ~sync_clk;
         end
         else begin
            cycle_counter <= cycle_counter - 1;
         end
      end
   end

endmodule // power_sync_gen_v1_0
