/*
 * DataUploader.h
 *
 *  Created on: Jun 19, 2017
 *      Author: andrew
 */

#ifndef APP_SRC_RESOURCES_PARTICLEUPLOAD_H_
#define APP_SRC_RESOURCES_PARTICLEUPLOAD_H_

class DataUploader {
public:
	static void tick_loop();

private:

	static void uploadDataBuffer();

};

#endif /* APP_SRC_RESOURCES_PARTICLEUPLOAD_H_ */
