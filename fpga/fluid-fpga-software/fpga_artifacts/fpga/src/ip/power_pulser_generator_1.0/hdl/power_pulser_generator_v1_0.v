`timescale 1 ns / 1 ps

module power_pulser_generator_v1_0 #
  (
   
   )
   (
    input clk,
    input rst_n,

    input sync_signal,
    output reg pulse
    );


   reg     sync_latent;

   always@( posedge clk ) begin
      if( !rst_n ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         pulse <= 1'h0;
         sync_latent <= 1'h0;
         // End of automatics
      end
      else begin
         sync_latent <= sync_signal;
         if( (sync_latent == 0) && (sync_signal == 1)) begin
            pulse <= 1'b1;
         end
         else begin
            pulse <= 1'b0;
         end
      end
   end
   
endmodule
