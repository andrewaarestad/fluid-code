`timescale 1 ns / 1 ps

module adc_data_aligner_v1_0 #
  (
   parameter integer DA_INVERT = 0,
   parameter integer DB_INVERT = 0,
   parameter integer DA_2_INVERT = 0,
   parameter integer DB_2_INVERT = 0,   
   parameter integer FRAME_INVERT = 0,
   parameter integer BITSLIP_TIMEOUT = 100,
   parameter integer C_adc_data_TDATA_WIDTH = 32,
   parameter integer C_adc_data_START_COUNT = 32
   
   )
   (

    input [29 :0]                                 interleaved_data,
    output reg [4:0]                              bitslip,

    input wire                                    adc_data_aclk,
    input wire                                    adc_data_aresetn,
   
    output reg                                    adc_data1_tvalid,
    output reg [C_adc_data_TDATA_WIDTH-1 : 0]     adc_data1_tdata,
    output reg [(C_adc_data_TDATA_WIDTH/8)-1 : 0] adc_data1_tstrb,
    output reg                                    adc_data1_tlast,
    input wire                                    adc_data1_tready,

    output reg                                    adc_data2_tvalid,
    output reg [C_adc_data_TDATA_WIDTH-1 : 0]     adc_data2_tdata,
    output reg [(C_adc_data_TDATA_WIDTH/8)-1 : 0] adc_data2_tstrb,
    output reg                                    adc_data2_tlast,
    input wire                                    adc_data2_tready

    );
    
   integer                                        i;
   reg [5:0]                                      da,db,frame;
   reg [5:0]                                      da_2, db_2;
   reg [11:0]                                     data_c1, data_c2;
   
   localparam [2:0] 
     IDLE = 0,
     BITSLIP_STATE = 1,
     WAIT = 2;
   
   reg [2:0]                                      state,next_state;
   reg [7:0]                                      duration;
   wire                                           aligned;
   
   assign aligned = (frame == 6'b000111) ? 1'b1 : 1'b0;
   
   always@(*) begin
      for( i = 0 ; i < 6; i = i + 1) begin
         frame[i] = (FRAME_INVERT == 0) ? interleaved_data[i*5 + 0] : ~interleaved_data[i*5 + 0];         
         da[i]    = (DA_INVERT == 0)    ? interleaved_data[i*5 + 1] : ~interleaved_data[i*5 + 1];
         db[i]    = (DB_INVERT == 0)    ? interleaved_data[i*5 + 2] : ~interleaved_data[i*5 + 2];
         da_2[i]  = (DA_2_INVERT == 0)  ? interleaved_data[i*5 + 3] : ~interleaved_data[i*5 + 3];
         db_2[i]  = (DB_2_INVERT == 0)  ? interleaved_data[i*5 + 4] : ~interleaved_data[i*5 + 4];
      end
   end
   
   // Creates internal 12-bit data
   always@(posedge adc_data_aclk) begin
      if( !adc_data_aresetn ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         data_c1 <= 12'h0;
         data_c2 <= 12'h0;
         // End of automatics
      end
      else begin
         for( i = 0 ; i < 6; i = i + 1) begin
            data_c1[(5 - i)*2 + 1] <= da[i];
            data_c1[(5 - i)*2 + 0] <= db[i];
            
            data_c2[(5 - i)*2 + 1] <= da_2[i];
            data_c2[(5 - i)*2 + 0] <= db_2[i];
            
         end
      end
   end
   
   // Puts data onto axi stream interface
   always@(posedge adc_data_aclk) begin
      if( !adc_data_aresetn ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         adc_data1_tdata <= {C_adc_data_TDATA_WIDTH{1'b0}};
         adc_data1_tlast <= 1'h0;
         adc_data1_tstrb <= {(1+((C_adc_data_TDATA_WIDTH/8)-1)){1'b0}};
         adc_data1_tvalid <= 1'h0;
         adc_data2_tdata <= {C_adc_data_TDATA_WIDTH{1'b0}};
         adc_data2_tlast <= 1'h0;
         adc_data2_tstrb <= {(1+((C_adc_data_TDATA_WIDTH/8)-1)){1'b0}};
         adc_data2_tvalid <= 1'h0;
         // End of automatics
      end
      else begin
         adc_data1_tvalid <= 1'b1;
         adc_data1_tdata  <= $signed(data_c1);
         adc_data1_tstrb  <= 4'b1111;
         adc_data1_tlast  <= 1'b0;
         
         adc_data2_tvalid <= 1'b1;
         adc_data2_tdata  <= $signed(data_c2);
         adc_data2_tstrb  <= 4'b1111;
         adc_data2_tlast  <= 1'b0;
         
      end
   end
   
   always@(posedge adc_data_aclk) begin
      if( !adc_data_aresetn ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         duration <= 8'h0;
         state <= 3'h0;
         // End of automatics
      end
      else begin
         if( duration == 0 ) begin
            state <= next_state;
            duration <= 0;
            case(next_state)
              WAIT: duration <= BITSLIP_TIMEOUT;
            endcase // case (next_state)
         end
         else begin
            duration <= duration - 1;
         end
      end
   end
   
   always@(posedge adc_data_aclk) begin
      if( !adc_data_aresetn ) begin
         /*AUTORESET*/
         // Beginning of autoreset for uninitialized flops
         bitslip <= 5'h0;
         // End of automatics
      end
      else begin
         case(state)
           BITSLIP_STATE: bitslip <= 5'b11111;
           default: bitslip <= 5'b00000;
         endcase
      end
   end
   
   always@(*) begin
      case(state)
        IDLE: next_state = aligned == 1'b0 ? BITSLIP_STATE: IDLE;
        BITSLIP_STATE: next_state = WAIT;
        WAIT: next_state = IDLE;
        default: next_state = IDLE;
      endcase
   end
   
endmodule

