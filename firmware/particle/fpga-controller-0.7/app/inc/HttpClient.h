#ifndef __HTTP_CLIENT_H_
#define __HTTP_CLIENT_H_

#include "application.h"
#include "spark_wiring_string.h"
#include "spark_wiring_tcpclient.h"
#include "spark_wiring_usbserial.h"

/**
 * Defines for the HTTP methods.
 */
static const char* HTTP_METHOD_GET    = "GET";
static const char* HTTP_METHOD_POST   = "POST";
static const char* HTTP_METHOD_PUT    = "PUT";
static const char* HTTP_METHOD_DELETE = "DELETE";
static const char* HTTP_METHOD_PATCH = "PATCH";

static const int HTTP_RESULT_SUCCESS = 0;
static const int HTTP_RESULT_FAIL_CONNECTION_FAILED = 1;
static const int HTTP_RESULT_FAIL_CONNECTION_LOST = 2;
static const int HTTP_RESULT_FAIL_TIMEOUT = 3;
static const int HTTP_RESULT_FAIL_NO_RESPONSE = 4;

/**
 * This struct is used to pass additional HTTP headers such as API-keys.
 * Normally you pass this as an array. The last entry must have NULL as key.
 */
typedef struct
{
  const char* header;
  const char* value;
} http_header_t;

/**
 * HTTP Request struct.
 * hostname request host
 * path	 request path
 * port     request port
 * body	 request body
 */
typedef struct
{
  String hostname;
  IPAddress ip;
  String path;
  // TODO: Look at setting the port by default.
  //int port = 80;
  int port;
  String body;
} http_request_t;

/**
 * HTTP Response struct.
 * status  response status code.
 * body	response body
 */
typedef struct
{
  int status;
  String body;
} http_response_t;

class HttpClient {
public:
    /**
    * Public references to variables.
    */
    TCPClient client;
    char buffer[2048];

    /**
    * Constructor.
    */
    HttpClient(void);

    /**
    * HTTP request methods.
    * Can't use 'delete' as name since it's a C++ keyword.
    */
    int get(http_request_t &aRequest, http_response_t &aResponse)
    {
        return request(aRequest, aResponse, (http_header_t*)NULL, HTTP_METHOD_GET);
    }

    int post(http_request_t &aRequest, http_response_t &aResponse)
    {
    	return request(aRequest, aResponse, (http_header_t*)NULL, HTTP_METHOD_POST);
    }

    int put(http_request_t &aRequest, http_response_t &aResponse)
    {
    	return request(aRequest, aResponse, (http_header_t*)NULL, HTTP_METHOD_PUT);
    }

    int del(http_request_t &aRequest, http_response_t &aResponse)
    {
    	return request(aRequest, aResponse, (http_header_t*)NULL, HTTP_METHOD_DELETE);
    }

    int get(http_request_t &aRequest, http_response_t &aResponse, http_header_t headers[])
    {
    	return request(aRequest, aResponse, headers, HTTP_METHOD_GET);
    }

    int post(http_request_t &aRequest, http_response_t &aResponse, http_header_t headers[])
    {
    	return request(aRequest, aResponse, headers, HTTP_METHOD_POST);
    }

    int put(http_request_t &aRequest, http_response_t &aResponse, http_header_t headers[])
    {
    	return request(aRequest, aResponse, headers, HTTP_METHOD_PUT);
    }

    int del(http_request_t &aRequest, http_response_t &aResponse, http_header_t headers[])
    {
    	return request(aRequest, aResponse, headers, HTTP_METHOD_DELETE);
    }
	
    int patch(http_request_t &aRequest, http_response_t &aResponse, http_header_t headers[])
    {
    	return request(aRequest, aResponse, headers, HTTP_METHOD_PATCH);
    }

private:
    /**
    * Underlying HTTP methods.
    */
    int request(http_request_t &aRequest, http_response_t &aResponse, http_header_t headers[], const char* aHttpMethod);
    void sendHeader(const char* aHeaderName, const char* aHeaderValue);
    void sendHeader(const char* aHeaderName, const int aHeaderValue);
    void sendHeader(const char* aHeaderName);

    bool out(const char *s);
    bool out(const char *s, int len);
};

#endif /* __HTTP_CLIENT_H_ */
