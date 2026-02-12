module pulser_driver_tb();

   /*AUTOWIRE*/
   // Beginning of automatic wires (for undeclared instantiated-module outputs)
   wire [2:0]           pulser;                 // From uut of pulser_driver_v1_0.v
   // End of automatics
   /*AUTOREGINPUT*/
   // Beginning of automatic reg inputs (for undeclared instantiated-module inputs)
   reg                  clk;                    // To uut of pulser_driver_v1_0.v
   reg [15:0]           phase_step;             // To uut of pulser_driver_v1_0.v
   reg                  rst_n;                  // To uut of pulser_driver_v1_0.v
   reg                  trigger;                // To uut of pulser_driver_v1_0.v
   reg                  update;                 // To uut of pulser_driver_v1_0.v
   reg [15:0]           wave_duration;          // To uut of pulser_driver_v1_0.v
   // End of automatics

   pulser_driver_v1_0 uut 
     (
      /*AUTOINST*/
      // Outputs
      .pulser                           (pulser[2:0]),
      // Inputs
      .clk                              (clk),
      .rst_n                            (rst_n),
      .phase_step                       (phase_step[15:0]),
      .wave_duration                    (wave_duration[15:0]),
      .update                           (update),
      .trigger                          (trigger));
   
   always #12.5 clk = ~clk;


   initial begin
      clk = 0;
      rst_n = 0;
      update = 0;
      trigger = 0;

      #100
        rst_n = 1;
        
      #100
        phase_step <= 16'd10484;
        wave_duration <= 16'd50;
      #50
        update <= 1'b1;
      #100
        update <= 1'b0;
      #100
        trigger = 1;
      #100
        trigger = 0;

   end
 
     
endmodule // pulser_driver_tb
