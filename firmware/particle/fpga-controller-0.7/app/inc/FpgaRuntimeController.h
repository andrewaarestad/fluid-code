
#ifndef APP_INC_FPGARUNTIMECONTROLLER_H_
#define APP_INC_FPGARUNTIMECONTROLLER_H_

#include "packet_type_fpga_1hz_measurement_data.h"
#include "packet_defines.h"

class FpgaRuntimeController {


public:

    static void fpgaReady();
    static void fpgaMeasurementsPacketReceived(packet_type_fpga_1hz_measurement_data_body_t *packet, packet_header_t *header, uint8_t *body);

private:




};



#endif /* APP_INC_FPGARUNTIMECONTROLLER_H_ */
