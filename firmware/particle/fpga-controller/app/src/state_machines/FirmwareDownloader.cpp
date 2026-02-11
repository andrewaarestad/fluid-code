
#include "FirmwareDownloader.h"

#include <string>
#include <sstream>
#include <vector>
#include <iterator>
#include <math.h>

#include "Particle.h"
#include "fluid_config.h"
#include "SparkJson.h"
#include "HttpDownload.h"
#include "HttpClient.h"
//#include "FlashOperations.h"
#include "LedController.h"
#include "FluidApiClient.h"
#include "FluidLogging.h"
#include "FlashScripts.h"

//#define DOWNLOAD_BUFFER_SIZE 4096
#define DOWNLOAD_BUFFER_SIZE 8192

typedef struct {
	int bytesDownloaded;
	int millisWritingFlash;
	int millisReadingHttp;
	int downloadStartMillis;
	int bytesExpected;
	int millisElapsed;
	int bytesDownloadedThisPeriod;
} download_stats_t;



typedef struct {
	HttpClient client;
	firmware_download_info_t latestFirmware;
	download_state_t currentDownloadState;
	stored_fpga_image_info_t storedFirmware;
	bool downloadDidStart;
	bool downloadDidEnd;

	download_stats_t download_stats;

	byte *downloadBuffer;

} fpga_image_manager_local_t;

static fpga_image_manager_local_t _local;

HttpDownload http(LOGGING_LEVEL_ERROR, 1000, 5, 500);
HttpDownloadHeader headers[] = {
		{ "Accept" , "*/*"},
		{ NULL, NULL } // NOTE: Always terminate headers will NULL
};

HttpDownloadRequest request;
HttpDownloadResponse response;


/* _____PUBLIC FUNCTIONS_____________________________________________________ */

FirmwareDownloader::FirmwareDownloader(void)
{
	// TODO: MOVE THIS TO SCHEDULER
	seconds_until_next_fpgaImageCheck = 10 * 60;

	_local.currentDownloadState = DOWNLOAD_STATE_NONE;
	_local.downloadDidStart = false;
}

download_state_t FirmwareDownloader::currentState()
{
	return _local.currentDownloadState;
}

bool FirmwareDownloader::downloadDidStart()
{
	return _local.downloadDidStart;
}

void FirmwareDownloader::clearDownloadDidStartFlag()
{
	_local.downloadDidStart = false;
}

bool FirmwareDownloader::downloadDidEnd()
{
	return _local.downloadDidEnd;
}

void FirmwareDownloader::clearDownloadDidEndFlag()
{
	_local.downloadDidEnd = false;
}

void FirmwareDownloader::tick_loop(void)
{

	switch(_local.currentDownloadState){

	case DOWNLOAD_STATE_NONE:
		break;

	case DOWNLOAD_STATE_START:
		processStateDownloadStart();
		break;

	case DOWNLOAD_STATE_GET_LINKS:
		processStateGetLinks();
		break;

	case DOWNLOAD_STATE_START_IMAGE_DOWNLOAD:
		processStateStartImageDownload();
		break;

	case DOWNLOAD_STATE_DOWNLOADING_IMAGE:
		processStateDownloadingImage();
		break;

	case DOWNLOAD_STATE_DOWNLOAD_IMAGE_FINISHED:
		processStateDownloadImageFinished();
		break;

	case DOWNLOAD_STATE_START_SREC_DOWNLOAD:
		processStateStartSrecDownload();
		break;

	case DOWNLOAD_STATE_DOWNLOADING_SREC:
		processStateDownloadingSrec();
		break;

	case DOWNLOAD_STATE_DOWNLOAD_SREC_FINISHED:
		processStateDownloadSrecFinished();
		break;


	}
}

void FirmwareDownloader::tick_1hz(void)
{
	if (_local.currentDownloadState == DOWNLOAD_STATE_NONE) {
		if (seconds_until_next_fpgaImageCheck <= 0) {
			seconds_until_next_fpgaImageCheck = FPGA_IMAGE_CHECK_PERIOD_SEC;

			LOG_INFO("Triggering firmware update check");
			transitionToState(DOWNLOAD_STATE_START);
		} else {
			seconds_until_next_fpgaImageCheck--;
		}
	} else if (_local.currentDownloadState == DOWNLOAD_STATE_DOWNLOADING_IMAGE || _local.currentDownloadState == DOWNLOAD_STATE_DOWNLOADING_SREC) {
		instrumentDownloadStats();
	}
}


void FirmwareDownloader::checkForNewImage()
{
	// Check for presence of a previously downloaded image
	// If there's one there and it is valid, it must have finished downloading but crashed before it could be transferred to primary
	// In that case, now transfer it to primary

	//	LOG_INFO("FirmwareDownloaderanager::checkForNewImage()");
	//
	//	bool hasValidImage;
	//	HasValidDownloadedImage::run(&hasValidImage);
	//
	//	if (hasValidImage){
	//		LOG_INFO("Flash already has a valid downloaded image, starting with that.");
	//		_local.currentDownloadState = DOWNLOAD_STATE_DOWNLOAD_FINISHED;
	//	} else {
	LOG_INFO("Starting a fresh download.");

	transitionToState(DOWNLOAD_STATE_START);
	//	}
}


/***********************************************************
 * PRIVATE FUNCTIONS
 ***********************************************************/

void FirmwareDownloader::instrumentDownloadStats()
{
	char *downloadType;

	if (_local.currentDownloadState == DOWNLOAD_STATE_DOWNLOADING_IMAGE) {
		downloadType = "Image";
	} else {
		downloadType = "Srec";
	}


	double progress = (((double)_local.download_stats.bytesDownloaded) / _local.download_stats.bytesExpected) * 100;
	int progressInt = floor(progress);
	int progressDec = (int)((progress - progressInt) * 100);
	_local.download_stats.millisElapsed = millis() - _local.download_stats.downloadStartMillis;

	float elapsedMin = (float)_local.download_stats.millisElapsed / 60000;
	int elapsedInt = floor(elapsedMin);
	int elapsedDec = (int)((elapsedMin - elapsedInt) * 100);

	LOG_INFO("DL %s,%i,%i,%i.%02i%%,min=%i.%02i,%i,%i,%i",
			downloadType,
			_local.download_stats.bytesDownloaded,
			_local.download_stats.bytesExpected,

			progressInt,
			progressDec,

			elapsedInt,
			elapsedDec,

			_local.download_stats.millisReadingHttp,
			_local.download_stats.millisWritingFlash,
			_local.download_stats.bytesDownloadedThisPeriod
			);

	_local.download_stats.millisReadingHttp = 0;
	_local.download_stats.millisWritingFlash = 0;
	_local.download_stats.bytesDownloadedThisPeriod = 0;

}

void FirmwareDownloader::transitionToState(download_state_t state)
{
	_local.currentDownloadState = state;

	switch (state) {

	case DOWNLOAD_STATE_NONE:
		free(_local.downloadBuffer);
		LedController::stopControl();
		_local.downloadDidEnd = true;
		break;

	case DOWNLOAD_STATE_START:

		_local.downloadBuffer = (byte *)malloc(DOWNLOAD_BUFFER_SIZE);

		_local.downloadDidStart = true;
		break;

	case DOWNLOAD_STATE_GET_LINKS:
		break;

	case DOWNLOAD_STATE_START_IMAGE_DOWNLOAD:
		break;

	case DOWNLOAD_STATE_DOWNLOADING_IMAGE:

		_local.download_stats.bytesDownloaded = 0;
		_local.download_stats.millisWritingFlash = 0;
		_local.download_stats.millisReadingHttp = 0;
		_local.download_stats.downloadStartMillis = millis();
		_local.download_stats.bytesDownloaded = 0;
		_local.download_stats.bytesExpected = _local.latestFirmware.imageSizeBytes;
		_local.download_stats.millisElapsed = 0;
		_local.download_stats.bytesDownloadedThisPeriod = 0;

		break;

	case DOWNLOAD_STATE_DOWNLOAD_IMAGE_FINISHED:
		break;

	case DOWNLOAD_STATE_START_SREC_DOWNLOAD:
		break;

	case DOWNLOAD_STATE_DOWNLOADING_SREC:

		_local.download_stats.bytesDownloaded = 0;
		_local.download_stats.millisWritingFlash = 0;
		_local.download_stats.millisReadingHttp = 0;
		_local.download_stats.downloadStartMillis = millis();
		_local.download_stats.bytesDownloaded = 0;
		_local.download_stats.bytesExpected = _local.latestFirmware.srecSizeBytes;
		_local.download_stats.millisElapsed = 0;
		_local.download_stats.bytesDownloadedThisPeriod = 0;

		break;

	case DOWNLOAD_STATE_DOWNLOAD_SREC_FINISHED:
		break;

	case DOWNLOAD_STATE_FAILED:
		LOG_INFO("Download failed");

		// TODO: Send an event to the FLUID API

		transitionToState(DOWNLOAD_STATE_NONE);

		break;

	}
}


void FirmwareDownloader::processStateDownloadStart()
{
	LOG_INFO("FirmwareDownloader::processStateDownloadStart()");

	LedController::startControl();
	LedController::setColor(DebugCodePurple);

	FlashScripts::getStoredFirmwareImage(&_local.storedFirmware);

	transitionToState(DOWNLOAD_STATE_GET_LINKS);
}


void FirmwareDownloader::processStateGetLinks()
{
	LOG_INFO("Getting firmware update links");

	FluidApiClient::getFirmwareUpdateLinks(&_local.latestFirmware);

	if (_local.latestFirmware.valid) {
//		LOG_INFO("Got links: %s", _local.latestFirmware.imagePath);
		transitionToState(DOWNLOAD_STATE_START_IMAGE_DOWNLOAD);
	} else {
		LOG_INFO("Failed to get links.");
		transitionToState(DOWNLOAD_STATE_FAILED);
	}
}



void FirmwareDownloader::processStateStartImageDownload()
{
	if (_local.latestFirmware.valid){

		// if the latest version is different from the current version, download

		if (_local.storedFirmware.imageData.md5Valid && _local.latestFirmware.imageVersion == _local.storedFirmware.imageData.version){
			LOG_INFO("We already have the latest FPGA image in flash: %i, no download required.", _local.storedFirmware.imageData.version);

			transitionToState(DOWNLOAD_STATE_START_SREC_DOWNLOAD);

		} else {
			if (!_local.storedFirmware.imageData.md5Valid) {
				LOG_INFO("No local image found, downloading one...");
			} else {
				LOG_INFO("Local image version was %i, server image version was %i, updating..", _local.storedFirmware.imageData.version, _local.latestFirmware.imageVersion);
			}

			LOG_INFO("Erasing image download region..");
			FlashScripts::eraseImageDownloadRegion();

			request.hostname = _local.latestFirmware.imageHostname;
			request.port = 80;
			request.path = _local.latestFirmware.imagePath;

			LOG_INFO("Starting download:");
			LOG_INFO(" - hostname: %s", request.hostname);
			LOG_INFO(" - path: %s", request.path);
			LOG_INFO(" - port: %i", request.port);

			http.download(request, response, headers);
			transitionToState(DOWNLOAD_STATE_DOWNLOADING_IMAGE);

		}
	} else {
		LOG_INFO("Get firmware update link failed");

		transitionToState(DOWNLOAD_STATE_FAILED);
	}
}

void FirmwareDownloader::downloadChunk(bool *chunkValid, int *code, int *chunkLength, int bufferOffset)
{
	read_response_state_t responseState;
	process_result_enum_t result = http.process(&responseState, code, &_local.downloadBuffer[bufferOffset], DOWNLOAD_BUFFER_SIZE, chunkLength);

	*chunkValid = false;

	if (result == HTTP_PROCESS_FAILED_CHUNK_TOO_BIG) {
		LOG_INFO("http.process returned HTTP_PROCESS_FAILED_CHUNK_TOO_BIG");
		transitionToState(DOWNLOAD_STATE_FAILED);
	} else if (result == HTTP_PROCESS_FAILED_DISCONNECT || result == HTTP_PROCESS_EMPTY_READ_BUFFER) {
		// We should just continue processing
	} else if (*code == -1 || responseState == RESPONSE_STATE_HEADERS || *chunkLength == 0) {
		// wait and try again
	} else {
		*chunkValid = true;
	}

}

void FirmwareDownloader::processStateDownloadingImage()
{
	int code, length;

	int processStart = millis();

	bool shouldContinue = true;
	bool chunkValid;
	bool gotAtLeastOneValidChunk = false;
	int bytesProcessed = 0;

	while (shouldContinue) {

		downloadChunk(&chunkValid, &code, &length, bytesProcessed);

		if (chunkValid) {
			gotAtLeastOneValidChunk = true;
			bytesProcessed += length;
		}

		if (!chunkValid || bytesProcessed + 2 * length > DOWNLOAD_BUFFER_SIZE) {
			shouldContinue = false;
		}

	}

	if (gotAtLeastOneValidChunk) {
		if (code == 200){

			int storeStart = millis();
			FlashScripts::storeDownloadedImageChunk(_local.downloadBuffer, bytesProcessed, _local.download_stats.bytesDownloaded);

			_local.download_stats.bytesDownloaded += bytesProcessed;
			_local.download_stats.bytesDownloadedThisPeriod += bytesProcessed;
			_local.download_stats.millisReadingHttp += (storeStart - processStart);
			_local.download_stats.millisWritingFlash += (millis() - storeStart);

			if (_local.download_stats.bytesDownloaded == _local.download_stats.bytesExpected){
				LOG_INFO("Detected image download complete");
				transitionToState(DOWNLOAD_STATE_DOWNLOAD_IMAGE_FINISHED);
			}
		} else {
			LOG_INFO("Download had a bad status: %i, maybe we should clean something up here?", code);
			transitionToState(DOWNLOAD_STATE_FAILED);
		}
	}

}

void FirmwareDownloader::processStateDownloadImageFinished()
{
	_local.download_stats.millisElapsed = millis() - _local.download_stats.downloadStartMillis;
	int kbps = _local.download_stats.bytesDownloaded / _local.download_stats.millisElapsed * 1000 / 1024;
	LOG_INFO("Download image complete: %i bytes in %i ms = %i KB/s", _local.download_stats.bytesDownloaded, _local.download_stats.millisElapsed, kbps);

	http.finish();
	FlashScripts::processDownloadedImage(&_local.latestFirmware);
	LOG_INFO("Done downloading image");
	transitionToState(DOWNLOAD_STATE_START_SREC_DOWNLOAD);
}

void FirmwareDownloader::processStateStartSrecDownload()
{
	if (_local.latestFirmware.valid){

		// if the latest version is different from the current version, download

		if (_local.storedFirmware.srecData.md5Valid && _local.latestFirmware.srecVersion == _local.storedFirmware.srecData.version){
			LOG_INFO("We already have the latest FPGA srec in flash: %i, no download required.", _local.storedFirmware.srecData.version);
			transitionToState(DOWNLOAD_STATE_NONE);
		} else {
			if (!_local.storedFirmware.srecData.md5Valid) {
				LOG_INFO("Flash did not contain valid srec, downloading one...");
			} else {
				LOG_INFO("Local srec version was %i, server srec version was %i, updating local srec..", _local.storedFirmware.srecData.version, _local.latestFirmware.srecVersion);
			}

			FlashScripts::eraseSrecDownloadRegion();

			request.hostname = _local.latestFirmware.srecHostname;
			request.port = 80;
			request.path = _local.latestFirmware.srecPath;

			LOG_INFO("Starting download:");
			LOG_INFO(" - hostname: %s", request.hostname);
			LOG_INFO(" - path: %s", request.path);
			LOG_INFO(" - port: %i", request.port);

			http.download(request, response, headers);

			transitionToState(DOWNLOAD_STATE_DOWNLOADING_SREC);
		}
	} else {
		LOG_INFO("Get firmware update link failed srec");

		transitionToState(DOWNLOAD_STATE_FAILED);
	}
}

void FirmwareDownloader::processStateDownloadingSrec()
{
	int code, length;

	int processStart = millis();

	bool shouldContinue = true;
	bool chunkValid;
	bool gotAtLeastOneValidChunk = false;
	int bytesProcessed = 0;

	while (shouldContinue) {

		downloadChunk(&chunkValid, &code, &length, bytesProcessed);

		if (chunkValid) {
			gotAtLeastOneValidChunk = true;
			bytesProcessed += length;
		}

		if (!chunkValid || bytesProcessed + 2 * length > DOWNLOAD_BUFFER_SIZE) {
			shouldContinue = false;
		}

	}

	if (gotAtLeastOneValidChunk) {
		if (code == 200){

//			LOG_INFO("Storing srec chunk");

			int storeStart = millis();
			FlashScripts::storeDownloadedSrecChunk(_local.downloadBuffer, bytesProcessed, _local.download_stats.bytesDownloaded);

			_local.download_stats.bytesDownloaded += bytesProcessed;
			_local.download_stats.bytesDownloadedThisPeriod += bytesProcessed;
			_local.download_stats.millisReadingHttp += (storeStart - processStart);
			_local.download_stats.millisWritingFlash += (millis() - storeStart);

			if (_local.download_stats.bytesDownloaded == _local.download_stats.bytesExpected){
				LOG_INFO("Detected srec download complete");
				transitionToState(DOWNLOAD_STATE_DOWNLOAD_SREC_FINISHED);
			}
		} else {
			LOG_INFO("Download srec had a bad status: %i, maybe we should clean something up here?", code);
			transitionToState(DOWNLOAD_STATE_FAILED);
		}
	} else {
//		LOG_INFO("Did not get any valid chunks.");
	}
}

void FirmwareDownloader::processStateDownloadSrecFinished()
{
	_local.download_stats.millisElapsed = millis() - _local.download_stats.downloadStartMillis;
	int kbps = (int)((float)_local.download_stats.bytesDownloaded / _local.download_stats.millisElapsed / 1024);
	LOG_INFO("Download srec complete: %i bytes in %i ms = %i KB/s", _local.download_stats.bytesDownloaded, _local.download_stats.millisElapsed, kbps);

	http.finish();
	FlashScripts::processDownloadedSrec(&_local.latestFirmware);
	LOG_INFO("Done downloading!");
	transitionToState(DOWNLOAD_STATE_NONE);

	System.reset();
}
