/*
 * Networking.cpp
 *
 *  Created on: Jun 14, 2017
 *      Author: andrew
 */

#include "../../inc/FluidApi.h"

#include "../../inc/FpgaSpiInterface.h"
#include "fluid_config.h"
#include "SparkJson.h"
#include "Scheduler.h"
#include "DataBuffer.h"
#include "HttpClient.h"
#include "FluidLogging.h"

// ============================================================================
// PRIVATE DATA
// ============================================================================



int FluidApi::_availableFpgaVersion;
char *FluidApi::_fpgaDownloadLink;

HttpClient apiHttpClient;

// ============================================================================
// PUBLIC FUNCTIONS
// ============================================================================


void FluidApi::tick_loop()
{
//	if (getApiToken() == NULL){
//		if (WiFi.ready() && Scheduler::allowLogin()){
//			Serial.println("Triggering login");
//			Scheduler::didAttemptLogin();
//			login();
//		}
//	}
//	else {
//		if (Scheduler::shouldUploadDataBuffer()){
//			Scheduler::didUploadDataBuffer();
//			uploadDataBuffer();
//		} else if (Scheduler::shouldCheckForNewFirmware()){
//			Scheduler::didCheckForNewFirmware();
//			checkForNewFirmware();
//		}
//	}


	if (Scheduler::shouldCheckForNewFirmware()){
		Scheduler::didCheckForNewFirmware();
		//checkForNewFirmware();
	}
}




// ============================================================================
// PRIVATE FUNCTIONS
// ============================================================================

//void getLoginRequest(char *body, int bodyLength){
//
//	String deviceId = Particle.deviceID();
//	StaticJsonBuffer<200> jsonBuffer;
//	JsonObject& root = jsonBuffer.createObject();
//
//	root["particleId"] = deviceId.c_str();
//	root["clientKey"] = FLUID_API_CLIENT_KEY;
//
//	root.printTo(body, bodyLength);
//}
//
//void Networking::login()
//{
//	Serial.println("Logging in...");
//	char body[140];
//	memset(body, 0, sizeof(body));
//
////	uint8_t deviceIdChars[deviceId.length() + 1];
////	deviceId.getBytes(deviceIdChars, deviceId.length());
////	deviceIdChars[deviceId.length()] = 0;
////
////
////	DynamicJsonBuffer jsonBuffer;
////	JsonObject& root = jsonBuffer.createObject();
////
////	root["particleId"] = deviceId.c_str();
////	root["clientKey"] = FLUID_API_CLIENT_KEY;
////
////	root.printTo(body, sizeof(body));
//
//	getLoginRequest(body, sizeof(body));
//
//
//	//Serial.printlnf("Creating request with body: %s", body);
//
////	HttpsClientRequest *request = new HttpsClientRequest("POST", FLUID_API_HOST, "/deviceapi/v1/login", "{}");
//	HttpsClientRequest *request = new HttpsClientRequest("POST", FLUID_API_HOST, "/deviceapi/v1/login", body);
//	HttpsClientResponse *response = new HttpsClientResponse();
//
//	//Serial.printlnf("Created request with body: %s", request->body);
//
//	//	request.hostname = "devapi.fluidwatermeter.com";
//	//	request.port = 443;
//	//	request.path = "/deviceapi/v1/login";
//	//	request.httpVerb = "POST";
//	//
//	//	request.body = (uint8_t *)body;
//
//	Serial.println("starting login request...");
//	httpsClient.request(request, response, standardHeaders);
//
//	Serial.print("Login response status: ");
//	Serial.println(response->statusCode);
//
//
//	//	Serial.println("");
//	//	Serial.printlnf("Response headers: %s", (char *)response->headers);
//	//	Serial.println("");
//	//	Serial.printlnf("Response body: %s", (char *)response->body);
//	//	Serial.println("");
//
////	JsonObject& responseJson = jsonBuffer.parseObject((char *)response->body);
////
////	if (responseJson == JsonObject::invalid()){
////		Serial.printlnf("Invalid JSON: %s", response->body);
////	} else {
////		Serial.println("Successfully parsed response.");
////
////		JsonObject& data = responseJson["data"];
////
////		//data.prettyPrintTo(Serial);
////
////		const char *token = data["token"];
////
////		JsonObject& pubsub = data["pubSubToken"];
////		const char *access_token = pubsub["access_token"];
////		//const char *token_type = pubsub["token_type"];
////		//const char *expiry_date = pubsub["expiry_date"];
////
////		JsonObject& fpga = data["fpga"];
////		int version = fpga["version"];
////		const char *link = fpga["link"];
////
////
////		teardown();
////
////		if (token != NULL){
////			_apiToken = (char *)malloc(strlen(token) + 1);
////			strcpy(_apiToken, token);
////		}
////		if (access_token != NULL){
////			_pubSubAccessToken = (char *)malloc(strlen(access_token) + 1);
////			strcpy(_pubSubAccessToken, access_token);
////		}
////		if (link != NULL){
////			_fpgaDownloadLink = (char *)malloc(strlen(link) + 1);
////			strcpy(_fpgaDownloadLink, link);
////		}
////
////		_availableFpgaVersion = version;
////
////
////
////		Serial.printlnf("API Token: %s", _apiToken);
////		Serial.printlnf("PubSub Access Token: %s", _pubSubAccessToken);
////		Serial.printlnf("FPGA Version: %i", _availableFpgaVersion);
////		Serial.printlnf("FPGA Image Link: %s", _fpgaDownloadLink);
////	}
//
//	delete(request);
//	delete(response);
//}


void FluidApi::checkForNewFirmware()
{
	LOG_INFO("FIRMWARE,CHECK");

	DynamicJsonBuffer jsonBuffer;

	http_request_t request;
	http_response_t response;
	http_header_t headers[3];

	char urlPath[80];

	sprintf(urlPath, "/api/v1/firmware/update");

	char authHeader[80];
	sprintf(authHeader, "Bearer %s", Particle.deviceID().c_str());

//	request.hostname = "fluid-data-dev.herokuapp.com";
	request.hostname = "api.fluidwatermeter.com";
	request.port = 80;
	request.path = "/api/v1/firmware/update";

	headers[0].header = "Authorization";
	headers[0].value = authHeader;
	headers[1].header = "Content-Type";
	headers[1].value = "application/json";
	headers[2].header = NULL;
	headers[2].value = NULL;

	int result = apiHttpClient.get(request, response, headers);

	if (result == HTTP_RESULT_SUCCESS) {

		JsonObject& responseJson = jsonBuffer.parseObject((char *)response.body.c_str());

		if (responseJson == JsonObject::invalid()){
			LOG_ERROR("Invalid Firmware JSON");
			LOG_ERROR("%s", response.body.c_str());
		} else {

			JsonObject& data = responseJson["data"];

			data.prettyPrintTo(Serial);

			const char *link = data["presignedUrl"];
			int version = data["version"];

			teardown();

			if (link != NULL){
				_fpgaDownloadLink = (char *)malloc(strlen(link) + 1);
				strcpy(_fpgaDownloadLink, link);
			}

			_availableFpgaVersion = version;

			LOG_INFO("FPGA Version: %i", _availableFpgaVersion);
			LOG_INFO("FPGA Image Link: %s", _fpgaDownloadLink);
		}

	} else {
		LOG_ERROR("Firmware request failed!");
	}


}



void FluidApi::teardown()
{
	if (_fpgaDownloadLink != NULL){
		free(_fpgaDownloadLink);
		_fpgaDownloadLink = NULL;
	}
	_availableFpgaVersion = -1;
}

