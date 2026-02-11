/*
 * ParticleUpload.cpp
 *
 *  Created on: Jun 19, 2017
 *      Author: andrew
 */

#include "DataUploader.h"

#include "../../inc/FpgaSpiInterface.h"
#include "SparkJson.h"
#include "fluid_config.h"
#include "DataBuffer.h"
#include "Scheduler.h"
#include "HttpClient.h"
#include "FluidLogging.h"
#include "PhotonWatchdogs.h"

#define MAX_READINGS_PER_MESSAGE (5 * 60)

#define NUM_UPLOAD_RETRIES 0

// TODO: MALLOC JSON
//char json[6096];

data_buffer_record_t _data_buffer_record;


HttpClient httpClient;


void DataUploader::tick_loop()
{
	if (Scheduler::shouldUploadDataBuffer()){

		if (DataBuffer::count() > 0){

			DataBuffer::peek(&_data_buffer_record);

			LOG_INFO("UPLOAD,START,%s,%i", Time.timeStr().c_str(),DataBuffer::count());
//			LOG_INFO(": Uploading %i readings. <Latest reading> f: %.02f, a: %i, temp: %i", DataBuffer::count(), _readings.output_flow_rate, _readings.accumulation, _readings.output_temperature);

			uploadDataBuffer();
			LOG_INFO("UPLOAD,DONE");
			Scheduler::didUploadDataBuffer();
			LOG_INFO("UPLOAD,Scheduler updated");
		}

	}
	//	else if (Scheduler::shouldCheckForNewFirmware()){
	//		Scheduler::didCheckForNewFirmware();
	//		checkForNewFirmware();
	//	}
}


void sendUploadRequest(char *message, int numRetriesLeft)
{
//	LOG_INFO("UPLOAD,REQ");
	http_request_t request;
	http_response_t response;
	http_header_t headers[3];

	char urlPath[255];

	uint32_t freemem = System.freeMemory();
	LOG_INFO("UPLOAD,SPRINTF,%i,%i", freemem, strlen(message));

//	delay(500);

//	Particle.deviceID().c_str()

	sprintf(urlPath, "/api/v1/data/upload?particleId=%s", Particle.deviceID().c_str());
//	sprintf(urlPath, "/api/v1/data/upload?particleId=asdf");

//	LOG_INFO("UPLOAD,PATH");

//	delay(500);

	char authHeader[80];
//	sprintf(authHeader, "Bearer %s", Particle.deviceID().c_str());
	sprintf(authHeader, "Bearer %s", "asdf");


//	LOG_INFO("UPLOAD,HEADER");

//	delay(500);

	request.hostname = "data.fluidwatermeter.com";
	//request.hostname = "fluid-data-dev.herokuapp.com";
	//request.hostname = "fluid-api-dev.herokuapp.com";
	request.port = 80;
	request.path = urlPath;
	request.body = message;

	headers[0].header = "Authorization";
	headers[0].value = authHeader;
	headers[1].header = "Content-Type";
	headers[1].value = "application/json";
	headers[2].header = NULL;
	headers[2].value = NULL;

//	LOG_INFO("UPLOAD,REQ_START");

//	delay(500);

	PhotonWatchdogs::tickle();
	int result = httpClient.post(request, response, headers);

	PhotonWatchdogs::tickle();
//	LOG_INFO("UPLOAD,REQ_COMPLETE");

//	delay(500);

	if (result == HTTP_RESULT_SUCCESS) {
		LOG_INFO("UPLOAD,SUCCESS");
		DataBuffer::clear();
		LOG_INFO("UPLOAD,Cleared Buffer");

	} else {
		if (numRetriesLeft > 0){
			LOG_ERROR("Upload failed, retrying %i more times...", numRetriesLeft);
			sendUploadRequest(message, numRetriesLeft - 1);
		} else {

			LOG_ERROR("Upload failed!");
		}
	}

}

void DataUploader::uploadDataBuffer()
{
	char systemVersion[10];
	memset(systemVersion,0,10);
	sprintf(systemVersion, "%s", System.version().c_str());

	if (DataBuffer::count() > 0){

		DynamicJsonBuffer jsonBuffer;

		LOG_INFO("Uploading data buffer with %i readings", DataBuffer::count());


		JsonObject& message = jsonBuffer.createObject();

		JsonObject& versions = message.createNestedObject("v");
		versions["f"] = FW_VERSION;
		versions["p"] = systemVersion;

		JsonObject& data = message.createNestedObject("d");
		JsonArray& flows = data.createNestedArray("f");


		int firstAccum = 0;
		int lastAccum = 0;
		int signalStrength = 0;
		int signalStrengthMetric = 0;
		int firstTimestamp = 0;
		int lastTimestamp = 0;
		int lastTemperature = 0;

		int numItems = DataBuffer::count();


		for (int ii=0; ii<numItems; ii++){
			DataBuffer::get(ii, &_data_buffer_record);


			// TODO: GRAB VERSION FROM STATE

			versions["m"] = 44;

			if (ii == 0){
				firstAccum = _data_buffer_record.accumulation;
				firstTimestamp = _data_buffer_record.timestamp;
			}
			lastTemperature = _data_buffer_record.temperature;
			lastAccum = _data_buffer_record.accumulation;
			lastTimestamp = _data_buffer_record.timestamp;
			signalStrength = _data_buffer_record.signal_strength_metric;
			signalStrengthMetric = _data_buffer_record.signal_strength;

			flows.add(_data_buffer_record.flow_gpm,3);

		}



		float gallons = ((float)lastAccum) / 0x100;
		if (lastAccum >= firstAccum){
			gallons = ((float)lastAccum - firstAccum) / 0x100;
//			Serial.printlnf("First accum: %i, last accum: %i, gal=%i", firstAccum, lastAccum, gallons);
		}

		data["t1"] = firstTimestamp;
		data["t2"] = lastTimestamp;
		//data["d"] = duration;
		data["s"] = signalStrengthMetric;
		data["sr"] = signalStrength;

		data["fa"] = ((float)firstAccum) / 0x100;
		data["a"] = ((float)lastAccum) / 0x100;
		data["g"] = gallons;
		data["t"] = lastTemperature;

		//		data.prettyPrintTo(Serial);

		LOG_INFO("mallocing %d bytes for JSON body", message.size() + 1);
		char *jsonBuf = malloc(message.size() + 1);
		LOG_INFO("malloc complete");

		int messageBytes = message.printTo(jsonBuf, message.size());

		LOG_INFO("UPLOAD,SIZE,%d", messageBytes);



		sendUploadRequest(jsonBuf, NUM_UPLOAD_RETRIES);
		LOG_INFO("sendUploadRequest complete");

		LOG_INFO("freeing jsonBuf");
		free(jsonBuf);
		LOG_INFO("free complete");


	} else {
		LOG_ERROR("No data in buffer, skipping upload.");
	}



}
