`timescale 1 ns / 1 ps

module pulser_driver_v1_0 #
  (
   parameter [15:0] DEFAULT_DURATION = 16'd149,
   parameter [15:0] DEFAULT_PHASE_STEP = 16'd2621,
   parameter integer ZERO_CYCLES = 10
   )
   (
    input            clk,
    input            rst_n,

    input [15:0]     phase_step,
    input [15:0]     wave_duration,
    input            update,

    output [15:0]    ps_o,
    output [15:0]    wd_o,
    output [15:0]    ac_o,
    
    input            trigger,
    output reg       done,
    output reg [2:0] pulser
    
    );

   reg [15:0]    accumulation_register;
   reg [15:0]    phase_step_i;
   reg [15:0]    wave_duration_i;

   reg           sel,a,b;
   
   
   reg [3:0]     state, next_state;
   reg [15:0]    duration;
   localparam [3:0]
     IDLE = 0,
     RUNNING = 1,
     ZERO = 2,
     DONE = 3;

   assign ps_o = phase_step_i;
   assign wd_o = wave_duration_i;
   assign ac_o = accumulation_register;

   always@(posedge clk) begin
      pulser <= {b, a, sel};
      done <= (state == ZERO) && (duration == 0) ? 1'b1 :1'b0;
   end
   
   always@(posedge clk) begin
      if( !rst_n ) begin
         wave_duration_i <= DEFAULT_DURATION;
         phase_step_i <= DEFAULT_PHASE_STEP;
      end
      else begin
         if( update == 1'b1 ) begin
            wave_duration_i <= wave_duration;
            phase_step_i <= phase_step;
         end
      end
   end
   

   always@(posedge clk) begin
      if( !rst_n ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         duration <= 16'h0;
         state <= 4'h0;
         // End of automatics
      end
      else
      begin
         if( duration == 0 ) begin
            state <= next_state;
            case(next_state)
              RUNNING: duration <= wave_duration_i;
              ZERO: duration <= ZERO_CYCLES;
              default: duration <= 0;
            endcase
         end
         else begin
            duration <= duration - 1;
         end
      end
   end

   always@(posedge clk) begin
      if( ! rst_n ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         a <= 1'h0;
         accumulation_register <= 16'h0;
         b <= 1'h0;
         sel <= 1'h0;
         // End of automatics
      end
      else begin
         case(state)
           IDLE: begin
              accumulation_register <= 0;
              sel <= 1'b1;
              a <= 1'b1;
              b <= 1'b1;
           end
           RUNNING: begin
              accumulation_register <= accumulation_register + phase_step_i;
              sel <= 1'b0;
              a <= ~accumulation_register[15];
              b <= accumulation_register[15];
           end
           ZERO: begin
              sel <= 1'b0;
              a <= 1'b0;
              b <= 1'b0;
           end
           DONE: begin
              sel <= 1'b1;
              a <= 1'b1;
              b <= 1'b1;
           end
         endcase
      end
   end

   always@(*) begin
      case(state)
        IDLE: next_state = (trigger == 1'b1) ? RUNNING : IDLE;
        RUNNING: next_state = ZERO;
        ZERO: next_state = DONE;
        DONE: next_state = (trigger == 1'b0) ? IDLE : DONE;
        default: next_state = IDLE;
      endcase
   end
   
endmodule
