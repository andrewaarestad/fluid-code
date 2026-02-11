enum spiState {waiting, receiving, finished};

static uint8_t rx_buffer[24];
static uint8_t tx_buffer[24];
spiState select_state = waiting;
int csChan;
int cs1 = D4;
int cs2 = D5;
int ss = D6;


void onTransferFinished() {
   select_state = finished; // indicate that data is available
}

void getData(uint8_t state) {
   if (state == 1 && select_state == 0){
       if(csChan == 1)
           SPI.transfer(tx_buffer, rx_buffer, sizeof(rx_buffer), onTransferFinished);
       else
           SPI.transfer(tx_buffer, rx_buffer+12, sizeof(rx_buffer), onTransferFinished);
       select_state = receiving; // indicate that data is coming in
   }

}

void cs1_int(){
   digitalWriteFast(ss, pinReadFast(cs1));
}

void cs2_int(){
   digitalWriteFast(ss, pinReadFast(cs2));
}

/* executes once at startup */
void setup() {
   Serial.begin(9600);
   SPI.begin(SPI_MODE_SLAVE, A2); // this is standard
   SPI.onSelect(getData); // get the data when we are selected
   SPI.setBitOrder(MSBFIRST); // this is standard
   SPI.setDataMode(SPI_MODE0); // read up on which mode to use


   pinMode(cs1, INPUT);
   pinMode(cs2, INPUT);
   pinMode(ss, OUTPUT);
   digitalWrite(ss, HIGH);

   attachInterrupt(cs1, cs1_int, CHANGE);
   csChan = 1;

}

/* executes continuously after setup() runs */
void loop() {

   if(select_state == finished){
       // Switch channels
       if(csChan == 1){
           detachInterrupt(cs1);
           attachInterrupt(cs2, cs2_int, CHANGE);
           csChan = 2;
       }else{
           detachInterrupt(cs2);
           attachInterrupt(cs1, cs1_int, CHANGE);
           csChan = 1;
       }
       // Print out the recieved bytes on the serial port
       String spiBuffer;// = String(rx_buffer[0], HEX);
       for (int i = 0; i < 20; i++) {
           //Serial.printf("%02x ", rx_buffer[i]);

           spiBuffer += String(rx_buffer[i],HEX);

           // sprintf(spiBuffer, "%02x ", rx_buffer[i]);
       }
       // spiBuffer += String(spiBuffer,HEX);
       //Serial.println();
       Particle.publish("display",spiBuffer);
       select_state = waiting; // get ready for more data
   }
}
