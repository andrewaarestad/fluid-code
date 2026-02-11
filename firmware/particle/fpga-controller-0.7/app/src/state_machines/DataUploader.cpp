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
	char json[6096];

	char systemVersion[10];
	memset(systemVersion,0,10);
	sprintf(systemVersion, "%s", System.version().c_str());

	if (DataBuffer::count() > 0){
		//const char *systemFirmwareVersion = System.version().c_str();


		//const int BUFFER_SIZE = JSON_OBJECT_SIZE(3) + 6 * JSON_ARRAY_SIZE(60);
		DynamicJsonBuffer jsonBuffer;

		LOG_INFO("Uploading data buffer with %i readings", DataBuffer::count());




		//JsonObject& root = jsonBuffer.createObject();

		//JsonArray& messages = root.createNestedArray("messages");

		JsonObject& message = jsonBuffer.createObject();

		JsonObject& versions = message.createNestedObject("v");
		versions["f"] = FW_VERSION;
		versions["p"] = systemVersion;

		//	Serial.println("Built versions object:");
		//	versions.prettyPrintTo(Serial);
		//	Serial.println("");

		JsonObject& data = message.createNestedObject("d");

		// TODO: Intelligently populate duration
		//data["d"] = 60;

		//JsonArray& timestamps = data.createNestedArray("t");
		JsonArray& flows = data.createNestedArray("f");
		//JsonArray& accums = data.createNestedArray("a");
		//JsonArray& signalStrengthMetrics = data.createNestedArray("s");
		//JsonArray& signalStrengthRaws = data.createNestedArray("sr");


		int firstAccum = 0;
		int lastAccum = 0;
		int signalStrength = 0;
		int signalStrengthMetric = 0;
		int firstTimestamp = 0;
		int lastTimestamp = 0;
		int lastTemperature = 0;

		int numItems = DataBuffer::count();

//		LOG_INFO("At data upload, buffer contained %i items.", numItems);

		for (int ii=0; ii<numItems; ii++){
			DataBuffer::get(ii, &_data_buffer_record);


			// TODO: GRAB VERSION FROM STATE

			versions["m"] = 44;
//			versions["m"] = _data_buffer_record.version;

			if (ii == 0){
				firstAccum = _data_buffer_record.accumulation;
				firstTimestamp = _data_buffer_record.timestamp;
//				Serial.printlnf("Set first readings: %i %f", firstAccum, firstTimestamp);
			}
			lastTemperature = _data_buffer_record.temperature;
			lastAccum = _data_buffer_record.accumulation;
			lastTimestamp = _data_buffer_record.timestamp;
			signalStrength = _data_buffer_record.signal_strength_metric;
			signalStrengthMetric = _data_buffer_record.signal_strength;

			//timestamps.add(_readings.timestamp,1);
			flows.add(_data_buffer_record.flow_gpm,3);

//			Serial.printlnf("Upload processed reading: t=%f, f=%f, a=%i", _readings.p1_read_timestamp, _readings.output_flow_rate, (uint32_t)_readings.accumulation);
		}

//		LOG_INFO("Last readings: %i %i", lastAccum, lastTimestamp);

//		while(DataBuffer::count() > 0 && numReadings < MAX_READINGS_PER_MESSAGE) {
//
//			DataBuffer::pop(&_readings);
//
//			versions["m"] = _readings.version;
//
//			if (numReadings == 0){
//				firstAccum = _readings.accumulation;
//				firstTimestamp = _readings.timestamp;
//			}
//			lastAccum = _readings.accumulation;
//			lastTimestamp = _readings.timestamp;
//			signalStrength = _readings.signal_strength_metric;
//			signalStrengthMetric = _readings.signal_strength;
//
//			//timestamps.add(_readings.timestamp,1);
//			flows.add(_readings.output_flow_rate,3);
//			//accums.add((uint32_t)_readings.accumulation);
//			//			signalStrengthMetrics.add(_readings.signal_strength_metric);
//			//			signalStrengthRaws.add((uint32_t)_readings.signal_strength);
//
//			//Serial.printlnf("reading: %i - %f", _readings.timestamp, _readings.output_flow_rate);
//
//			numReadings++;
//		}

		//int duration = lastTimestamp - firstTimestamp + 1;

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

		//data["a2"] = lastAccum;

//		Serial.println("Built data object:");
//		data.prettyPrintTo(Serial);
//		Serial.println("");


//		Serial.println("Built message object:");
//		message.prettyPrintTo(Serial);
//		Serial.println("");

		//char *jsonBuf = malloc(message.size());

//		LOG_INFO("Copying to json");

		message.printTo(json, sizeof(json));

		//Serial.printlnf("Captured %i readings with %i chars, bufsize = %i", numReadings, strlen(json), jsonBuffer.size());

		//	Serial.println("Captured JSON with ");
		//	Serial.print(strlen(json));
		//	Serial.print(" chars, bufsize = ");
		//	Serial.println(jsonBuffer.size());
		//	Serial.println(json);

//		LOG_INFO("JSON prepared.");

		sendUploadRequest(json, NUM_UPLOAD_RETRIES);
				LOG_INFO("sendUploadRequest complete");

	} else {
		LOG_ERROR("No data in buffer, skipping upload.");
	}



}
