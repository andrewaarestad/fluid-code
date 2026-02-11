#include "HttpClient.h"

static const uint16_t TIMEOUT = 25000; // Allow maximum 25s between data packets.

#define BODY_CHUNK_SIZE 256
static uint8_t bodyChunkBuffer[BODY_CHUNK_SIZE+1];

//#define LOGGING

#define TX_RESULT_FAILED -16
#define TX_RETRY_LIMIT 10000

/**
 * Constructor.
 */
HttpClient::HttpClient()
{

}

/**
 * Method to send a header, should only be called from within the class.
 */
void HttpClient::sendHeader(const char* aHeaderName, const char* aHeaderValue)
{
	out(aHeaderName);
	out(": ");
	out(aHeaderValue);
	out("\r\n");
}

void HttpClient::sendHeader(const char* aHeaderName, const int aHeaderValue)
{
	char buffer[16];
	itoa(aHeaderValue, buffer, 10);
	sendHeader(aHeaderName, buffer);
}

//void HttpClient::sendHeader(const char* aHeaderName, const char* aHeaderValue)
//{
//	client.print(aHeaderName);
//	client.print(": ");
//	client.println(aHeaderValue);
//
//#ifdef LOGGING
//	Serial.print(aHeaderName);
//	Serial.print(": ");
//	Serial.println(aHeaderValue);
//#endif
//}
//
//void HttpClient::sendHeader(const char* aHeaderName, const int aHeaderValue)
//{
//	client.print(aHeaderName);
//	client.print(": ");
//	client.println(aHeaderValue);
//
//#ifdef LOGGING
//	Serial.print(aHeaderName);
//	Serial.print(": ");
//	Serial.println(aHeaderValue);
//#endif
//}

//void HttpClient::sendHeader(const char* aHeaderName)
//{
//	client.println(aHeaderName);
//
//#ifdef LOGGING
//	Serial.println(aHeaderName);
//#endif
//}

void HttpClient::sendHeader(const char* aHeaderName)
{
	out(aHeaderName);
}

/**
 * Method to send an HTTP Request. Allocate variables in your application code
 * in the aResponse struct and set the headers and the options in the aRequest
 * struct.
 */
int HttpClient::request(http_request_t &aRequest, http_response_t &aResponse, http_header_t headers[], const char* aHttpMethod)
{
	int txResult;

	// If a proper response code isn't received it will be set to -1.
	aResponse.status = -1;

	// NOTE: The default port tertiary statement is unpredictable if the request structure is not initialised
	// http_request_t request = {0} or memset(&request, 0, sizeof(http_request_t)) should be used
	// to ensure all fields are zero
	bool connected = false;

#ifdef LOGGING
	if(aRequest.hostname!=NULL) {
		Serial.print("HttpClient>\tConnecting to: ");
		Serial.print(aRequest.hostname);
	} else {
		Serial.print("HttpClient>\tConnecting to IP: ");
		Serial.print(aRequest.ip);
	}
	Serial.print(":");
	Serial.println( (aRequest.port) ? aRequest.port : 80);
#endif

	if(aRequest.hostname!=NULL) {
		connected = client.connect(aRequest.hostname.c_str(), (aRequest.port) ? aRequest.port : 80 );
	}   else {
		connected = client.connect(aRequest.ip, aRequest.port);
	}

#ifdef LOGGING
	if (connected) {
		if(aRequest.hostname!=NULL) {
			Serial.print("HttpClient>\tConnected to: ");
			Serial.print(aRequest.hostname);
		} else {
			Serial.print("HttpClient>\tConnected to IP: ");
			Serial.print(aRequest.ip);
		}
		Serial.print(":");
		Serial.println(aRequest.port);
	} else {
		Serial.println("HttpClient>\tConnection failed.");
	}
#endif

	if (!connected) {
		client.stop();
		// If TCP Client can't connect to host, exit here.
		return HTTP_RESULT_FAIL_CONNECTION_FAILED;
	}

	//
	// Send HTTP Headers
	//

#ifdef LOGGING
	Serial.println("HttpClient>\tStart of HTTP Request.");
#endif

	// Send initial headers (only HTTP 1.0 is supported for now).
	if (!out(aHttpMethod)){
		client.stop();
		return HTTP_RESULT_FAIL_CONNECTION_LOST;
	}
	if (!out(" ")){
		client.stop();
		return HTTP_RESULT_FAIL_CONNECTION_LOST;
	}
	if (!out(aRequest.path)){
		client.stop();
		return HTTP_RESULT_FAIL_CONNECTION_LOST;
	}
	if (!out(" HTTP/1.0\r\n")){
		client.stop();
		return HTTP_RESULT_FAIL_CONNECTION_LOST;
	}

	// Send General and Request Headers.
	sendHeader("Connection", "close"); // Not supporting keep-alive for now.
	if(aRequest.hostname!=NULL) {
		sendHeader("HOST", aRequest.hostname.c_str());
	}

	//Send Entity Headers
	// TODO: Check the standard, currently sending Content-Length : 0 for empty
	// POST requests, and no content-length for other types.
	if (aRequest.body != NULL) {
		sendHeader("Content-Length", (aRequest.body).length());
	} else if (strcmp(aHttpMethod, HTTP_METHOD_POST) == 0) { //Check to see if its a Post method.
		sendHeader("Content-Length", 0);
	}

	if (headers != NULL){
		int i = 0;
		while (headers[i].header != NULL){
			if (headers[i].value != NULL) {
				sendHeader(headers[i].header, headers[i].value);
			} else {
				sendHeader(headers[i].header);
			}
			i++;
		}
	}

	// Empty line to finish headers
	if (!out("\r\n")){
		client.stop();
		return HTTP_RESULT_FAIL_CONNECTION_LOST;
	}
	client.flush();

	//
	// Send HTTP Request Body
	//

	if (aRequest.body != NULL) {


		// Send the body in chunks
		int numFullChunks = strlen(aRequest.body) / BODY_CHUNK_SIZE;
		int remainder = strlen(aRequest.body) % BODY_CHUNK_SIZE;

		for (int ii=0; ii<numFullChunks; ii++){

			aRequest.body.getBytes(bodyChunkBuffer, BODY_CHUNK_SIZE + 1, ii * BODY_CHUNK_SIZE);

			if (!out((char *)bodyChunkBuffer, BODY_CHUNK_SIZE)){
				client.stop();
				return HTTP_RESULT_FAIL_CONNECTION_LOST;
			}
		}

		if (remainder > 0){

			aRequest.body.getBytes(bodyChunkBuffer, remainder + 1, numFullChunks * BODY_CHUNK_SIZE);

			if (!out((char *)bodyChunkBuffer, remainder)){
				client.stop();
				return HTTP_RESULT_FAIL_CONNECTION_LOST;
			}
		}

		client.flush();


//#ifdef LOGGING
//		Serial.println(aRequest.body);
//#endif
	}

#ifdef LOGGING
	Serial.println("HttpClient>\tEnd of HTTP Request.");
#endif

	// clear response buffer
	memset(&buffer[0], 0, sizeof(buffer));


	//
	// Receive HTTP Response
	//
	// The first value of client.available() might not represent the
	// whole response, so after the first chunk of data is received instead
	// of terminating the connection there is a delay and another attempt
	// to read data.
	// The loop exits when the connection is closed, or if there is a
	// timeout or an error.

	unsigned int bufferPosition = 0;
	unsigned long lastRead = millis();
	unsigned long firstRead = millis();
	bool error = false;
	bool timeout = false;

	do {
#ifdef LOGGING
		int bytes = client.available();
		if(bytes) {
			Serial.print("\r\nHttpClient>\tReceiving TCP transaction of ");
			Serial.print(bytes);
			Serial.println(" bytes.");
		}
#endif

		while (client.available()) {
			char c = client.read();
#ifdef LOGGING
			Serial.print(c);
#endif
			lastRead = millis();

			if (c == -1) {
				error = true;

#ifdef LOGGING
				Serial.println("HttpClient>\tError: No data available.");
#endif

				break;
			}

			// Check that received character fits in buffer before storing.
			if (bufferPosition < sizeof(buffer)-1) {
				buffer[bufferPosition] = c;
			} else if ((bufferPosition == sizeof(buffer)-1)) {
				buffer[bufferPosition] = '\0'; // Null-terminate buffer
				client.stop();
				error = true;

#ifdef LOGGING
				Serial.println("HttpClient>\tError: Response body larger than buffer.");
#endif
			}
			bufferPosition++;
		}
		buffer[bufferPosition] = '\0'; // Null-terminate buffer

#ifdef LOGGING
		if (bytes) {
			Serial.print("\r\nHttpClient>\tEnd of TCP transaction.");
		}
#endif

		// Check that there hasn't been more than 5s since last read.
		timeout = millis() - lastRead > TIMEOUT;

		// Unless there has been an error or timeout wait 200ms to allow server
		// to respond or close connection.
		if (!error && !timeout) {
			delay(200);
		}
	} while (client.connected() && !timeout && !error);

#ifdef LOGGING
	if (timeout) {
		Serial.println("\r\nHttpClient>\tError: Timeout while reading response.");
		client.stop();
		return HTTP_RESULT_FAIL_TIMEOUT;
	}
	Serial.print("\r\nHttpClient>\tEnd of HTTP Response (");
	Serial.print(millis() - firstRead);
	Serial.println("ms).");
#endif
	client.stop();

	String raw_response(buffer);

	// Not super elegant way of finding the status code, but it works.
	String statusCode = raw_response.substring(9,12);

#ifdef LOGGING
	Serial.print("HttpClient>\tStatus Code: ");
	Serial.println(statusCode);
#endif

	int bodyPos = raw_response.indexOf("\r\n\r\n");
	if (bodyPos == -1) {
#ifdef LOGGING
		Serial.println("HttpClient>\tError: Can't find HTTP response body.");
#endif

		return HTTP_RESULT_FAIL_NO_RESPONSE;
	}
	// Return the entire message body from bodyPos+4 till end.
	aResponse.body = "";
	aResponse.body += raw_response.substring(bodyPos+4);
	aResponse.status = atoi(statusCode.c_str());

	return HTTP_RESULT_SUCCESS;
}

bool HttpClient::out(const char *s, int len)
{
	int retryCount = 0;
	int tx = TX_RESULT_FAILED;

	while (tx == TX_RESULT_FAILED && retryCount < TX_RETRY_LIMIT){
		tx = client.write((uint8_t *)s, len);
		if (tx == TX_RESULT_FAILED){
#ifdef LOGGING
			Serial.print('.');
#endif
			delay(1);
			retryCount++;
		}
	}

	if (tx == TX_RESULT_FAILED) {
#ifdef LOGGING
		Serial.printlnf("WARNING: Failed to write chunk, got -16 result after %i retries", retryCount);
#endif
		return false;
	} else if (tx != len){
#ifdef LOGGING
		Serial.printlnf("WARNING: Failed to write expected number of bytes, sent %i, expected %i", tx, len);
#endif
		return false;
	} else {
#ifdef LOGGING
		Serial.write((uint8_t *)s, len);
		Serial.flush();
#endif
		return true;
	}

}

bool HttpClient::out(const char *s)
{
	return out(s, strlen(s));
}
