`timescale 1 ns / 1 ps

module adc_packet_generator_v1_0 #
  (

   parameter integer COLLECTION_SAMPLES = 4000,
   
   // Parameters of Axi Slave Bus Interface adc_data_in
   parameter integer C_adc_data_in_TDATA_WIDTH = 32,
   
   // Parameters of Axi Master Bus Interface packet_out
   parameter integer C_packet_out_TDATA_WIDTH = 32,
   parameter integer C_packet_out_START_COUNT = 32
   )
   (
    
    input                                            trigger,
    
    // Ports of Axi Slave Bus Interface adc_data_in
    input wire                                       adc_data_in_aclk,
    input wire                                       adc_data_in_aresetn,
    output wire                                      adc_data_in_tready,
    input wire [C_adc_data_in_TDATA_WIDTH-1 : 0]     adc_data_in_tdata,
    input wire [(C_adc_data_in_TDATA_WIDTH/8)-1 : 0] adc_data_in_tstrb,
    input wire                                       adc_data_in_tlast,
    input wire                                       adc_data_in_tvalid,
    
    // Ports of Axi Master Bus Interface packet_out
    output wire                                      packet_out_tvalid,
    output wire [C_packet_out_TDATA_WIDTH-1 : 0]     packet_out_tdata,
    output wire [(C_packet_out_TDATA_WIDTH/8)-1 : 0] packet_out_tstrb,
    output wire                                      packet_out_tlast,
    input wire                                       packet_out_tready
    );
   
   localparam [3:0] 
     IDLE = 4'd1,
     FIRST = 4'd2,
     RUNNING = 4'd3,
     LAST = 4'd4,
     DONE = 4'd5;
   
   reg [3:0]                                         state, next_state;
   reg [15:0]                                        duration;

   wire                                              clk, rst_n;
   
   assign clk = adc_data_in_aclk;
   assign rst_n = adc_data_in_aresetn;

   // Routes Outputs
   assign packet_out_tvalid = (state == RUNNING) ? 1'b1 : 1'b0;
   assign packet_out_tdata = (state == RUNNING) ? adc_data_in_tdata : 0;
   assign packet_out_tstrb = (state == RUNNING) ? adc_data_in_tstrb : 0;
   assign packet_out_tlast = (state == RUNNING) && (duration == 0) ? 1'b1 : 1'b0;

   assign adc_data_in_tready = 1'b1;
   
   always@(posedge clk) begin
      if( ~rst_n ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         duration <= 16'h0;
         state <= 4'h0;
         // End of automatics
      end
      else begin
         if( duration == 0 ) begin
            state <= next_state;
            case(next_state)
              RUNNING: duration <= COLLECTION_SAMPLES;
              default: duration <= 0;
            endcase
         end
         else begin
            duration <= duration - 1;
         end
      end
   end

   always@(*) begin
      case(state)
        IDLE: next_state = trigger == 1'b1 ? RUNNING : IDLE;
        RUNNING: next_state = DONE;
        DONE: next_state = trigger == 1'b1 ? DONE : IDLE;
        default: next_state = IDLE;
      endcase
   end
   
endmodule
