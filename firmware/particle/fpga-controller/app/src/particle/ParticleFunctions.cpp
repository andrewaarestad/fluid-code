#include "application.h"
#include "FluidLogging.h"
#include "ParticleFunctions.h"

bool has_set_ip_variable = false;

int refreshIp(String extra)
{
	if (Particle.connected()){
		has_set_ip_variable = true;
		char   addr[16];
		IPAddress localIP = WiFi.localIP();
		sprintf(addr, "%u.%u.%u.%u", localIP[0], localIP[1], localIP[2], localIP[3]);

		uint32_t o1 = localIP[0];
		uint32_t o2 = localIP[1];
		uint32_t o3 = localIP[2];
		uint32_t o4 = localIP[3];

		uint32_t ip = (o1 << 24) + (o2 << 16) + (o3 << 8) + o4;

		Particle.variable("ip_address", addr, STRING);

//		Serial.printlnf("IP Address: %s", addr);
//		Serial.printlnf("IP Address hex: %x", ip);
//		Serial.printlnf("IP Address dec: %u", ip);
		return ip;
	} else {
		return 1;
	}
}

void ParticleFunctions::setup()
{
	Particle.function("refreshIp", refreshIp);
}

void ParticleFunctions::ensureIpFunctionRegistered()
{
	if (!has_set_ip_variable && millis() > 20000){
		has_set_ip_variable = true;
		char   addr[16];
		IPAddress localIP = WiFi.localIP();
		sprintf(addr, "%u.%u.%u.%u", localIP[0], localIP[1], localIP[2], localIP[3]);

		if (Particle.variable("ip_address", addr, STRING)) {
			LOG_INFO("Registered IP address Particle variable: %s", addr);

		} else {
			LOG_ERROR("Error: Failed to register IP address variable...");
		}

		if (Particle.function("refreshIp", refreshIp)){
			LOG_INFO("Registered refreshIp particle function.");

		} else {
			LOG_ERROR("Error: Failed to register refreshIp function...");

		}

	}
}
