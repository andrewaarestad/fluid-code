
TCPClient client;
bool connected;

void setup(){


  Serial.begin(9600);

  delay(5000);



}




void loop(){

  Serial.println("Connecting...");
  Serial.flush();

  connected = client.connect("upload.wikimedia.org", 80);

  if (connected){

      Serial.println("Connected");
      Serial.flush();
  } else {

      Serial.println("Failed to connect.");
      Serial.flush();
  }


  client.stop();

  delay(10000);


}
