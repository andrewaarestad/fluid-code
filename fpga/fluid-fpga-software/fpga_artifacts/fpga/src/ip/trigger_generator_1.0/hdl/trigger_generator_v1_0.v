`timescale 1 ns / 1 ps

module trigger_generator_v1_0 #
  (
   )
   (
    input  clk,
    input  rst_n,
    
    input  pulse,
    input  enable,
    
    output trigger
    );
   
   localparam [3:0]
     IDLE = 0,
     WAITING = 1,
     DONE = 2;
   
   reg [3:0] state, next_state;

   assign trigger = (state == WAITING) && (next_state == DONE) ? 1'b1 : 1'b0;
   
   always@(posedge clk) begin
      if( !rst_n ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         state <= 4'h0;
         // End of automatics
      end
      else begin
         state <= next_state;
      end
   end

   always@(*) begin
      case(state)
        IDLE: next_state = (enable == 1'b1) ? WAITING : IDLE;
        WAITING: next_state = (pulse == 1'b1) ? DONE : WAITING;
        DONE: next_state = (enable == 1'b0) ? IDLE : DONE;
        default: next_state = IDLE;
      endcase
   end
   
endmodule
