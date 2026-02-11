/*
v * HttpsClient.h
 *
 *  Created on: Jun 13, 2017
 *      Author: andrew
 */

#ifndef APP_SRC_NETWORKING_HTTPSCLIENT_H_
#define APP_SRC_NETWORKING_HTTPSCLIENT_H_

#include "TlsTcpClient.h"

#define LOGGING_LEVEL_NONE 0
#define LOGGING_LEVEL_ERROR 1
#define LOGGING_LEVEL_INFO 2
#define LOGGING_LEVEL_DEBUG 3

typedef void (*HttpsStreamCallback)(int statusCode, bool isComplete, byte *data, int length, void *userData);


/**
 * This struct is used to pass additional HTTP headers such as API-keys.
 * Normally you pass this as an array. The last entry must have NULL as key.
 */
struct HttpsClientHeader
{
  const char* header;
  const char* value;
};

/**
 * HTTPS Request class.
 * hostname request host
 * path	 request path
 * port     request port
 * httpVerb     request verb (e.g. GET, POST)
 */
class HttpsClientRequest
{
public:
	HttpsClientRequest(const char *verb, const char *host, const char *requestPath);
	HttpsClientRequest(const char *verb, const char *host, const char *requestPath, const char *body);
	~HttpsClientRequest();

	const char *hostname;
	IPAddress ip;
	const char *path;
	int port;
	const char *httpVerb;
	uint8_t *body;

private:
	void initWith(const char *verb, const char *host, const char *requestPath);
};

/**
 * HTTPS Response struct.
 * status  response status code.
 */
class HttpsClientResponse
{
public:
	HttpsClientResponse();
	~HttpsClientResponse();

	int statusCode;
	uint8_t *headers;
	uint8_t *body;
};

class HttpsClient
{
public:
	HttpsClient();
	HttpsClient(int logLevel, int bytesPerChunk, int retryAttempts, int retryTimeout);
	virtual ~HttpsClient();

	void request(HttpsClientRequest *request, HttpsClientResponse *response, HttpsClientHeader headers[], HttpsStreamCallback callback, void *callbackParam);
	void request(HttpsClientRequest *request, HttpsClientResponse *response, HttpsClientHeader headers[]);


private:

    int mBytesPerChunk;
    int mLoggingLevel;
    int mRetryAttempts;
    int mRetryTimeout;

    void performRequestWithRetry(HttpsClientRequest *request, HttpsClientResponse *response, HttpsClientHeader headers[], HttpsStreamCallback callback, void* callbackParam);
    bool attemptRequest(TlsTcpClient *client, HttpsClientRequest *request, HttpsClientHeader headers[], int byteRangeStart);
	void sendHeaders(TlsTcpClient *client, HttpsClientRequest *request, HttpsClientHeader headers[], int byteRangeStart);
	void sendBody(TlsTcpClient *client, HttpsClientRequest *request);
    int receiveResponse(TlsTcpClient *client, HttpsClientResponse *response, HttpsStreamCallback callback, void* callbackParam);

	void out(TlsTcpClient *client, const char *writeToClient);
	void sendHeader(TlsTcpClient *client, const char *aHeaderName, const char *aHeaderValue);
	void sendHeader(TlsTcpClient *client, const char *aHeaderName, const int aHeaderValue);
	void sendHeader(TlsTcpClient *client, const char *aHeaderName);

    void log(int loggingLevel, const char *message);
    void logLine(int loggingLevel, const char *message);
    void log(int loggingLevel, const int message);
    void logLine(int loggingLevel, const int message);
};

#endif /* APP_SRC_NETWORKING_HTTPSCLIENT_H_ */
