
`timescale 1 ns / 1 ps

	module fluid_spi_v1_0 #
	(
		// Users to add parameters here
         parameter TIMESTAMP_WIDTH = 40,
         parameter FLOW_WIDTH = 32,
         parameter TOTAL_FLOW_WIDTH = 40,
         parameter TEMPERATURE_WIDTH = 16,
         parameter MAG_WIDTH = 64,

	 // User parameters ends
	 // Do not modify the parameters beyond this line
         
         
	 // Parameters of Axi Slave Bus Interface S00_AXI
	 parameter integer C_S00_AXI_DATA_WIDTH	= 32,
	 parameter integer C_S00_AXI_ADDR_WIDTH	= 7
	 )
   (
    // Users to add ports here
    // Users to add ports here
    output [(TIMESTAMP_WIDTH - 1):0]            timestamp, // Seconds, 32 bits integer, 8 bits fraction
    output [(FLOW_WIDTH - 1):0]                 flow_rate, // Gallons per Minute, 16 bits integer, 16 bits fraction
    output [(TOTAL_FLOW_WIDTH - 1):0]           total_flow, // Gallons, 24 bits integer, 16 bits fraction
    output [(TEMPERATURE_WIDTH - 1):0]          temperature, // Location of peak signal
    output [(MAG_WIDTH - 1):0]                  magnitude,
    output                                      data_latch,
    
    // User ports ends
    // Do not modify the ports beyond this line
    
    
    // Ports of Axi Slave Bus Interface S00_AXI
    input wire                                  s00_axi_aclk,
    input wire                                  s00_axi_aresetn,
    input wire [C_S00_AXI_ADDR_WIDTH-1 : 0]     s00_axi_awaddr,
    input wire [2 : 0]                          s00_axi_awprot,
    input wire                                  s00_axi_awvalid,
    output wire                                 s00_axi_awready,
    input wire [C_S00_AXI_DATA_WIDTH-1 : 0]     s00_axi_wdata,
    input wire [(C_S00_AXI_DATA_WIDTH/8)-1 : 0] s00_axi_wstrb,
    input wire                                  s00_axi_wvalid,
    output wire                                 s00_axi_wready,
    output wire [1 : 0]                         s00_axi_bresp,
    output wire                                 s00_axi_bvalid,
    input wire                                  s00_axi_bready,
    input wire [C_S00_AXI_ADDR_WIDTH-1 : 0]     s00_axi_araddr,
    input wire [2 : 0]                          s00_axi_arprot,
    input wire                                  s00_axi_arvalid,
    output wire                                 s00_axi_arready,
    output wire [C_S00_AXI_DATA_WIDTH-1 : 0]    s00_axi_rdata,
    output wire [1 : 0]                         s00_axi_rresp,
    output wire                                 s00_axi_rvalid,
    input wire                                  s00_axi_rready
    );
   // Instantiation of Axi Bus Interface S00_AXI
   fluid_spi_v1_0_S00_AXI 
     # ( 
	 .C_S_AXI_DATA_WIDTH(C_S00_AXI_DATA_WIDTH),
	 .C_S_AXI_ADDR_WIDTH(C_S00_AXI_ADDR_WIDTH)
	 ) fluid_spi_v1_0_S00_AXI_inst 
       (
        .timestamp(timestamp), // Seconds, 32 bits integer, 8 bits fraction
        .flow_rate(flow_rate), // Gallons per Minute, 16 bits integer, 16 bits fraction
        .total_flow(total_flow), // Gallons, 24 bits integer, 16 bits fraction
        .temperature(temperature), // Location of peak signal
        .magnitude(magnitude),
        .data_latch(data_latch),
        
        .S_AXI_ACLK(s00_axi_aclk),
	.S_AXI_ARESETN(s00_axi_aresetn),
	.S_AXI_AWADDR(s00_axi_awaddr),
	.S_AXI_AWPROT(s00_axi_awprot),
	.S_AXI_AWVALID(s00_axi_awvalid),
	.S_AXI_AWREADY(s00_axi_awready),
	.S_AXI_WDATA(s00_axi_wdata),
	.S_AXI_WSTRB(s00_axi_wstrb),
	.S_AXI_WVALID(s00_axi_wvalid),
	.S_AXI_WREADY(s00_axi_wready),
	.S_AXI_BRESP(s00_axi_bresp),
	.S_AXI_BVALID(s00_axi_bvalid),
	.S_AXI_BREADY(s00_axi_bready),
	.S_AXI_ARADDR(s00_axi_araddr),
	.S_AXI_ARPROT(s00_axi_arprot),
	.S_AXI_ARVALID(s00_axi_arvalid),
	.S_AXI_ARREADY(s00_axi_arready),
	.S_AXI_RDATA(s00_axi_rdata),
	.S_AXI_RRESP(s00_axi_rresp),
	.S_AXI_RVALID(s00_axi_rvalid),
	.S_AXI_RREADY(s00_axi_rready)
	);
   
	// Add user logic here

	// User logic ends

	endmodule
