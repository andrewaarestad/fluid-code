/*
 * FluidApi.h
 *
 *  Created on: Jun 14, 2017
 *      Author: andrew
 */

#ifndef APP_SRC_INTERFACES_FLUIDAPI_H_
#define APP_SRC_INTERFACES_FLUIDAPI_H_



class FluidApi {
public:

	static void tick_loop();


private:

	static void checkForNewFirmware();
	static void teardown();

	static int _availableFpgaVersion;
	static char *_fpgaDownloadLink;

};

#endif /* APP_SRC_INTERFACES_FLUIDAPI_H_ */
