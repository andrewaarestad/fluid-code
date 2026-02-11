#include "FluidApiClient.h"
#include "application.h"

#include "SparkJson.h"
#include "HttpClient.h"
#include "FluidLogging.h"


char** str_split(char* a_str, const char a_delim);


static HttpClient fluidApiHttpClient;

void FluidApiClient::getFirmwareUpdateLinks(firmware_download_info_t *downloadInfo)
{
//	LOG_INFO("getFirmwareUpdateLink()");
	http_request_t request;
	http_response_t response;
	http_header_t headers[3];

	downloadInfo->valid = false;

	char urlPath[80];
	const char *hostname = "data.fluidwatermeter.com";

	sprintf(urlPath, "/api/v1/firmware/update?particleId=%s", Particle.deviceID().c_str());


	char authHeader[80];
	sprintf(authHeader, "Bearer %s", Particle.deviceID().c_str());

	request.hostname = hostname;
	//request.hostname = "fluid-data-dev.herokuapp.com";
	//request.hostname = "fluid-api-dev.herokuapp.com";
	request.port = 80;
	request.path = urlPath;

	headers[0].header = "Authorization";
	headers[0].value = authHeader;
	headers[1].header = "Content-Type";
	headers[1].value = "application/json";
	headers[2].header = NULL;
	headers[2].value = NULL;

//	LOG_INFO("Sending get links request: %s%s", hostname, urlPath);
	fluidApiHttpClient.get(request, response, headers);

//	LOG_INFO("Response status: %i", response.status);

	if (response.status == 200){
//		LOG_INFO("Parsing successful response: %s", response.body.c_str());

//		const size_t bufferSize = JSON_OBJECT_SIZE(2) + JSON_OBJECT_SIZE(3) + JSON_OBJECT_SIZE(4) + 3*JSON_OBJECT_SIZE(5) + 840;
//		DynamicJsonBuffer jsonBuffer(bufferSize);
		DynamicJsonBuffer jsonBuffer;

		int bodyLen = strlen(response.body.c_str());
//		LOG_INFO("mallocing %i bytes", bodyLen);
		char *body = (char *)malloc(bodyLen);

//		LOG_INFO("malloced %i", bodyLen);

		strcpy(body, response.body.c_str());
		JsonObject& root = jsonBuffer.parseObject(body);


		int code = root["code"]; // 200

		if (code == 200) {

//			LOG_INFO("Code %i, parsing response", code);

			JsonObject& image = root["data"]["image"];
			JsonObject& srec = root["data"]["srec"];
			const char* image_hostname = image["hostname"];
			const char* srec_hostname = srec["hostname"];
			const char* image_path = image["path"];
			const char* srec_path = srec["path"];
			int image_version = image["version"];
			int srec_version = srec["version"];
			const char* image_md5 = image["md5"];
			const char* srec_md5 = srec["md5"];
			long image_numBytes = image["numBytes"];
			long srec_numBytes = srec["numBytes"];


//			LOG_INFO("Parsed firmware info:");
//			LOG_INFO("Image Size: %i", image_numBytes);
//			LOG_INFO("Image Hostname: %s", image_hostname);
//			LOG_INFO("Image Path: %s", image_path);
//			LOG_INFO("Image Version: %i", image_version);
//			LOG_INFO("Image MD5: %s", image_md5);
//			LOG_INFO("SREC Size: %i", srec_numBytes);
//			LOG_INFO("SREC Hostname: %s", srec_hostname);
//			LOG_INFO("SREC Path: %s", srec_path);
//			LOG_INFO("SREC Version: %i", srec_version);
//			LOG_INFO("SREC MD5: %s", srec_md5);


//			LOG_INFO("split presigned urls");

			strcpy(downloadInfo->imagePath, image_path);
			strcpy(downloadInfo->imageHostname, image_hostname);
			strcpy(downloadInfo->imageMd5String, image_md5);
			downloadInfo->imageSizeBytes = image_numBytes;
			downloadInfo->imageVersion = image_version;

//			LOG_INFO("processed image data");

			strcpy(downloadInfo->srecPath, srec_path);
			strcpy(downloadInfo->srecHostname, srec_hostname);
			strcpy(downloadInfo->srecMd5String, srec_md5);
			downloadInfo->srecSizeBytes = srec_numBytes;
			downloadInfo->srecVersion = srec_version;

//			LOG_INFO("processed srec data");

			downloadInfo->valid = true;


			LOG_INFO("Firmware download metadata:");
			LOG_INFO(" - Image Size: %i", downloadInfo->imageSizeBytes);
			LOG_INFO(" - Image Hostname: %s", downloadInfo->imageHostname);
			LOG_INFO(" - Image Path: %s", downloadInfo->imagePath);
			LOG_INFO(" - Image Version: %i", downloadInfo->imageVersion);
			LOG_INFO(" - Image MD5: %s", downloadInfo->imageMd5String);
			LOG_INFO(" - SREC Size: %i", downloadInfo->srecSizeBytes);
			LOG_INFO(" - SREC Hostname: %s", downloadInfo->srecHostname);
			LOG_INFO(" - SREC Path: %s", downloadInfo->srecPath);
			LOG_INFO(" - SREC Version: %i", downloadInfo->srecVersion);
			LOG_INFO(" - SREC MD5: %s", downloadInfo->srecMd5String);



		} else {
			LOG_INFO("Failed to download: code=%i", code);
		}

		free(body);



	} else {
		LOG_INFO("Get links request failed: %i", response.status);
	}

}




char** str_split(char* a_str, const char a_delim)
{
	char** result    = 0;
	size_t count     = 0;
	char* tmp        = a_str;
	char* last_comma = 0;
	char delim[2];
	delim[0] = a_delim;
	delim[1] = 0;

	/* Count how many elements will be extracted. */
	while (*tmp)
	{
		if (a_delim == *tmp)
		{
			count++;
			last_comma = tmp;
		}
		tmp++;
	}

	/* Add space for trailing token. */
	count += last_comma < (a_str + strlen(a_str) - 1);

	/* Add space for terminating null string so caller
       knows where the list of returned strings ends. */
	count++;

	result = (char **)malloc(sizeof(char*) * count);

	if (result)
	{
		size_t idx  = 0;
		char* token = strtok(a_str, delim);

		while (token)
		{
			//            assert(idx < count);
			*(result + idx++) = strdup(token);
			token = strtok(0, delim);
		}
		//        assert(idx == count - 1);
		*(result + idx) = 0;
	}

	return result;
}
