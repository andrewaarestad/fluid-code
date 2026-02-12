`timescale 1 ns / 1 ps

module power_supply_suppression_v1_0 #
  (
   parameter [15:0] BLANK_CYCLES = 16'd5000
   )
   (

    input  clk,
    input  rst_n,

    input  done,
    output mask,
    output mask_n
    
    );

   localparam [3:0]
     IDLE = 0,
     RUNNING = 1,
     DONE = 2;

   reg [3:0] state, next_state;
   reg [15:0] duration;


   assign mask = (state == RUNNING) ? 1'b1 : 1'b0;
   assign mask_n = ~mask;
   
   always@(posedge clk) begin
      if( !rst_n ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         duration <= 16'h0;
         state <= 4'h0;
         // End of automatics
      end
      else begin
         if( duration == 0 ) begin
            state <= next_state;
            duration <= 0;
            case(next_state)
              RUNNING: duration <= BLANK_CYCLES;
            endcase
         end
         else begin
            duration <= duration - 1;
         end
      end
   end   

   always@(*) begin
      case(state)
        IDLE: next_state = (done == 1'b1) ? RUNNING : IDLE;
        RUNNING: next_state = DONE;
        DONE: next_state = (done == 1'b0) ? IDLE: DONE;
      endcase
   end
   
endmodule
