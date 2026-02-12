module adc_data_aligner_tb
();

 localparam C_adc_data_TDATA_WIDTH = 32;

 /*AUTOWIRE*/
 // Beginning of automatic wires (for undeclared instantiated-module outputs)
 wire [32-1:0] adc_data_tdata;// From uut of adc_data_aligner_v1_0.v
 wire                   adc_data_tlast;         // From uut of adc_data_aligner_v1_0.v
 wire [(32/8)-1:0] adc_data_tstrb;// From uut of adc_data_aligner_v1_0.v
 wire                   adc_data_tvalid;        // From uut of adc_data_aligner_v1_0.v
 wire                   aligned;                // From uut of adc_data_aligner_v1_0.v
 wire [2:0]             bitslip;                // From uut of adc_data_aligner_v1_0.v
 wire [11:0]            data;                   // From uut of adc_data_aligner_v1_0.v
 wire [5:0]             frame_out;              // From uut of adc_data_aligner_v1_0.v
 // End of automatics

 /*AUTOREGINPUT*/
 // Beginning of automatic reg inputs (for undeclared instantiated-module inputs)
 reg                    adc_data_aclk;          // To uut of adc_data_aligner_v1_0.v
 reg                    adc_data_aresetn;       // To uut of adc_data_aligner_v1_0.v
 reg                    adc_data_tready;        // To uut of adc_data_aligner_v1_0.v
 reg [17:0]             interleaved_data;       // To uut of adc_data_aligner_v1_0.v
 // End of automatics
 
 adc_data_aligner_v1_0 uut 
 (
  /*AUTOINST*/
  // Outputs
  .bitslip                              (bitslip[2:0]),
  .data                                 (data[11:0]),
  .frame_out                            (frame_out[5:0]),
  .aligned                              (aligned),
  .adc_data_tvalid                      (adc_data_tvalid),
  .adc_data_tdata                       (adc_data_tdata[C_adc_data_TDATA_WIDTH-1:0]),
  .adc_data_tstrb                       (adc_data_tstrb[(C_adc_data_TDATA_WIDTH/8)-1:0]),
  .adc_data_tlast                       (adc_data_tlast),
  // Inputs
  .interleaved_data                     (interleaved_data[17:0]),
  .adc_data_aclk                        (adc_data_aclk),
  .adc_data_aresetn                     (adc_data_aresetn),
  .adc_data_tready                      (adc_data_tready));
                           
   


   always
     #5 adc_data_aclk = !adc_data_aclk;


   initial
     begin
        adc_data_aclk = 0;
        adc_data_aresetn = 0;
        interleaved_data = 18'h3ffff;

        #100
          adc_data_aresetn = 1;

        
        
     end

   
endmodule
// Local Variables:
// verilog-library-directories:("../hdl")
// End:
