/*
 * TcpStreamer.cpp
 *
 *  Created on: Jun 26, 2017
 *      Author: andrew
 */

#include "TcpStreamer.h"
#include "Particle.h"
#include "fluid_config.h"
#include "PacketEncoder.h"
#include "FluidLogging.h"

int serverPort = 6123;
TCPServer server = TCPServer(serverPort);
TCPClient client;
char inmsg[512];
String myInStr;

bool has_init_tcp_server = false;

void out(const char *s) {server.write( (const uint8_t*)s, strlen(s) );  client.stop();}

void in(char *ptr, uint8_t timeout) {
	int pos = 0;
	unsigned long lastdata = millis();
	while ( client.available()  || (millis()-lastdata < timeout)) {
		if (client.available()) {
			char c = client.read();
			lastdata = millis();
			ptr[pos] = c;
			pos++;
		}
	}
	client.read();
	client.flush();
}

void TcpStreamer::ensureInit()
{
	if (!has_init_tcp_server && WiFi.ready()) {
		has_init_tcp_server = true;

		LOG_INFO("TCPSTREAM,INIT,%s,%s,%s,%i", String(WiFi.localIP()).c_str(), String(WiFi.subnetMask()).c_str(), WiFi.SSID(), serverPort);

		server.begin(); // begin listening for TCP connections

	}

}

void TcpStreamer::tick_loop()
{
	if (client.connected()){
		while (client.available()) {
			server.write(client.read());
		}
	} else {
		client = server.available();
	}
}

void TcpStreamer::send(meter_readings_t *readings)
{
	uint8_t *packet;
	int packetLength;

	PacketEncoder::encodeExtendedSingleMeterReadings(readings, &packet, &packetLength);

	if (client.connected()){
		server.write(packet, packetLength);
	}

	free(packet);
}

void TcpStreamer::forwardPacket(packet_header_t *header, uint8_t *body)
{
	if (client.connected()){
		server.write((uint8_t *)&header, sizeof(packet_header_t));
		server.write(body, header->length);
		server.write(body[header->length]);     // CRC byte 1
		server.write(body[header->length+1]);   // CRC byte 2
	}
}
