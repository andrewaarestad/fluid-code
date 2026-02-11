/*
 * SoftApController.h
 *
 *  Created on: Jul 18, 2017
 *      Author: andrew
 */

#ifndef APP_SRC_CONTROLLERS_SOFTAPCONTROLLER_H_
#define APP_SRC_CONTROLLERS_SOFTAPCONTROLLER_H_

class SoftApController {

public:

	SoftApController();

	void setupButtonPressedISR();
	void setupButtonReleasedISR();
	void timerTimeout();
};

#endif /* APP_SRC_CONTROLLERS_SOFTAPCONTROLLER_H_ */
