




import {Injectable} from "@angular/core";



export interface IPacketHeader {
  sop: number
  packetType: number
  packetLength: number
  sequence: number
  reserved1: number
}

export interface IPacket {
  header: IPacketHeader
  headerBytes: Array<number>
  bodyBytes: Array<number>
  crc: number
}

export interface IReadingsPacket {
  packet: IPacket
  timestamp: number
  flowRate: number
  accumulation: number
  temperature: number
  signalStrengthMetric: number
}

export interface IExtendedReadingsPacket {
  packet: IPacket | null
  timestamp: number
  flowRate: number
  accumulation: number
  temperature: number
  signalStrengthMetric: number
  rawFlowRate: number
  rawTemperature: number
  signalStrength: number
}

export interface IPacketStreamListener {
  readingsPacketReceived?(packet:IReadingsPacket): void;
  extendedReadingsPacketReceived?(packet: IExtendedReadingsPacket): void;
}

@Injectable()
export class StreamingService {
  
  socketTcpId: number | null = null;
  receivedDataBuffer: any = [];
  
  packetListener?: IPacketStreamListener;
  
  static isSocketsSupported(){
    return (<any>window).chrome.sockets !== undefined;
  }
  
  stop(){
    if (StreamingService.isSocketsSupported()){
      if (this.socketTcpId !== null){
        (<any>window).chrome.sockets.tcp.close(this.socketTcpId);
        this.socketTcpId = null;
      }
    }
  }
  
  connectMeterSocket(ipAddr: string, ipPort: number): Promise<any> {
    if (!StreamingService.isSocketsSupported()){
      return Promise.reject("Sockets not supported.");
    } else if (this.socketTcpId !== null) {
      return Promise.reject("Already connected.");
    } else {
      return new Promise((resolve, reject) => {
        console.log("Connecting to meter socket at " + ipAddr + ":" + ipPort);
        (<any>window).chrome.sockets.tcp.create({}, (createInfo: any) => {
          this.socketTcpId = createInfo.socketId;
          let connected = false;
          let timeout = setTimeout(() => {
            if (!connected){
              this.socketTcpId = null;
              reject("Socket connection timed out.");
            }
          }, 2000);
          (<any>window).chrome.sockets.tcp.connect(this.socketTcpId, ipAddr, ipPort, (result: number) => {
            clearTimeout(timeout);
            connected = true;
            if (result === 0) {
              console.log("Connected to socket.");
              resolve();
            } else {
              reject(result);
            }
          });
          (<any>window).chrome.sockets.tcp.onReceive.addListener((info: any) => {
            const data= arrayBufferToByteArray(info.data);
            //console.log("Rx: " + data.length + " bytes.");
            data.forEach(byte => {
              this.receivedDataBuffer.push(byte);
            });
            this.processReceivedSocketData();
          });
        });
      });
    }
    
  }
  
  processReceivedSocketData() {
    // discard bytes looking for SOP
    while (this.receivedDataBuffer.length > 0 && this.receivedDataBuffer[0] !== 0x8B) {
      this.receivedDataBuffer.shift();
    }
    const packet = extractPacket(this.receivedDataBuffer);
    if (packet === null){
      return;
    } else {
      for (let ii=0; ii<6+packet.header.packetLength+2; ii++){
        this.receivedDataBuffer.shift();
      }
      this.processPacket(packet);
      if (this.receivedDataBuffer.length >= 8){
        // There's still enough in the buffer to potentially contain another packet, process it
        this.processReceivedSocketData();
      }
    }
  }
  
  
  
  
  processPacket(packet: IPacket){
    //console.log("Processing packet: " + packet.header.packetType);
    
    // let packetString = "packet:";
    // for (let ii=0; ii<packet.body.length; ii++){
    //   packetString += " " + packet.body[ii].toString(16);
    // }
    // console.log(packetString);
    
    if (checkPacketCrc(packet)){
      
      if (packet.header.packetType === 1){
        if (this.packetListener && this.packetListener.readingsPacketReceived){
          const readingsPacket = parseReadingsPacket(packet);
          if (readingsPacket){
            this.packetListener.readingsPacketReceived(readingsPacket);
          }
        }
      } else if (packet.header.packetType === 2){
        if (this.packetListener && this.packetListener.extendedReadingsPacketReceived){
          const extendedReadingsPacket = parseExtendedReadingsPacket(packet);
          if (extendedReadingsPacket !== null) {
            this.packetListener.extendedReadingsPacketReceived(extendedReadingsPacket);
          }
        }
      } else {
        console.log("Warning, unhandled packet type: " + packet.header.packetType);
      }
    } else {
      console.log("Packet failed crc, skipping");
    }
    
  }
}



function arrayBufferToByteArray(buf: any){
  return new Uint8Array(buf);
}




function parseHeader(data: Array<number>): IPacketHeader {
  return {
    sop: data[0],
    packetType: data[1],
    packetLength: data[2] + data[3] * 256,
    sequence: data[4],
    reserved1: data[5]
  };
}

function extractPacket(data: Array<number>): IPacket | null {
  if (data.length < 8){
    // min packet length is 8 (header-only packet)
    return null;
  } else {
    const header = parseHeader(data);
    if (data.length < 6 + header.packetLength + 2){
      // not enough bytes for this packet
      return null;
    } else {
      const headerBytes = [];
      const bodyBytes = [];
      for (let ii=0; ii<6; ii++){
        headerBytes.push(data[ii]);
      }
      for (let ii=0; ii<header.packetLength; ii++){
        bodyBytes.push(data[6+ii]);
      }
      const crc = data[6+header.packetLength] * 256 + data[6+header.packetLength+1];
      return {
        header: header,
        headerBytes: headerBytes,
        bodyBytes: bodyBytes,
        crc: crc
      };
    }
  }
}

function parseReadingsPacket(packet: IPacket): IReadingsPacket | null {
  if (packet.bodyBytes.length !== 19){
    console.log("Error, unexpected meter readings packet length: " + packet.bodyBytes.length);
    return null;
  } else {
    return {
      packet: packet,
      timestamp: extractDoubleLittleEndian(packet.bodyBytes, 0),
      flowRate: extractFloatLittleEndian(packet.bodyBytes, 8) / 1000,
      accumulation: extractUint32LittleEndian(packet.bodyBytes, 12),
      temperature: extractUint16LittleEndian(packet.bodyBytes, 16) / 100,
      signalStrengthMetric: packet.bodyBytes[18]
    };
  }
  
}

function parseExtendedReadingsPacket(packet: IPacket): IExtendedReadingsPacket | null {
  if (packet.bodyBytes.length !== 33){
    console.log("Error, unexpected extended meter readings packet length: " + packet.bodyBytes.length);
    return null;
  } else {
    return {
      packet: packet,
      timestamp: extractDoubleLittleEndian(packet.bodyBytes, 0),
      flowRate: extractFloatLittleEndian(packet.bodyBytes, 8),
      accumulation: extractUint32LittleEndian(packet.bodyBytes, 12),
      temperature: extractUint16LittleEndian(packet.bodyBytes, 16) / 100,
      signalStrengthMetric: packet.bodyBytes[18],
      rawFlowRate: extractFloatLittleEndian(packet.bodyBytes, 19),
      rawTemperature: extractUint16LittleEndian(packet.bodyBytes, 23),
      signalStrength: extractUint64LittleEndian(packet.bodyBytes, 25)
    };
  }
}

function extractUint32LittleEndian(buffer: Array<number>, offset: number) {
  return buffer[offset] + buffer[offset+1] * 256 + buffer[offset+2] * 65536 + buffer[offset+3] * 16777216;
}

function extractUint16LittleEndian(buffer: Array<number>, offset: number) {
  return buffer[offset] + buffer[offset+1] * 256;
}

function extractUint64LittleEndian(buffer: Array<number>, offset: number) {
  return buffer[offset] + buffer[offset+1] * 256 + buffer[offset+2] * 65536 + buffer[offset+3] * 16777216 + buffer[offset+4] * 4294967296 + buffer[offset+5] * 1099511627776 + buffer[offset+6] * 281474976710656 + buffer[offset+7] * 72057594037927936;
}

function extractDoubleLittleEndian(buffer: Array<number>, offset: number ){
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  
  view.setUint8(7, buffer[offset]);
  view.setUint8(6, buffer[offset+1]);
  view.setUint8(5, buffer[offset+2]);
  view.setUint8(4, buffer[offset+3]);
  view.setUint8(3, buffer[offset+4]);
  view.setUint8(2, buffer[offset+5]);
  view.setUint8(1, buffer[offset+6]);
  view.setUint8(0, buffer[offset+7]);
  
  
  return view.getFloat64(0);
}

function extractFloatLittleEndian(buffer: Array<number>, offset: number) {
  //var data =  [64, 226, 157, 10];
  
  //console.log("Extracting float from bytes: " + buffer[offset].toString(16) + " " + buffer[offset+1].toString(16) + " " + buffer[offset+2].toString(16) + " " + buffer[offset+3].toString(16))

// Create a buffer
  const buf = new ArrayBuffer(4);
// Create a data view of it
  const view = new DataView(buf);
  
  view.setUint8(3, buffer[offset]);
  view.setUint8(2, buffer[offset+1]);
  view.setUint8(1, buffer[offset+2]);
  view.setUint8(0, buffer[offset+3]);

// set bytes
//   data.forEach(function (b, i) {
//     view.setUint8(i, b);
//   });

// Read the bits as a float; note that by doing this, we're implicitly
// converting it from a 32-bit float into JavaScript's native 64-bit double
// Done
  //console.log("Parsed float: " + num);
  
  return view.getFloat32(0);
}



// function generateExtendedReadingsPacket(timestamp: number, flowRate: number, accum: number, temperature: number, signalStrengthMetric: number, signalStrength: number) {
//   return {
//     packet: null,
//     timestamp: timestamp,
//     flowRate: flowRate,
//     accumulation: accum,
//     temperature: temperature,
//     signalStrengthMetric: signalStrengthMetric,
//     rawFlowRate: 0,
//     rawTemperature: 0,
//     signalStrength: signalStrength
//   }
// }


// CRC 16 CCITT ////////////////////////////////////////////////////////////////////////

const crcTable = [
    0X0000, 0X1189, 0X2312, 0X329B, 0X4624, 0X57AD, 0X6536, 0X74BF, //1
    0X8C48, 0X9DC1, 0XAF5A, 0XBED3, 0XCA6C, 0XDBE5, 0XE97E, 0XF8F7, //2
    0X1081, 0X0108, 0X3393, 0X221A, 0X56A5, 0X472C, 0X75B7, 0X643E, //3
    0X9CC9, 0X8D40, 0XBFDB, 0XAE52, 0XDAED, 0XCB64, 0XF9FF, 0XE876, //4
    0X2102, 0X308B, 0X0210, 0X1399, 0X6726, 0X76AF, 0X4434, 0X55BD, //5
    0XAD4A, 0XBCC3, 0X8E58, 0X9FD1, 0XEB6E, 0XFAE7, 0XC87C, 0XD9F5, //6
    0X3183, 0X200A, 0X1291, 0X0318, 0X77A7, 0X662E, 0X54B5, 0X453C, //7
    0XBDCB, 0XAC42, 0X9ED9, 0X8F50, 0XFBEF, 0XEA66, 0XD8FD, 0XC974, //8
    0X4204, 0X538D, 0X6116, 0X709F, 0X0420, 0X15A9, 0X2732, 0X36BB, //9
    0XCE4C, 0XDFC5, 0XED5E, 0XFCD7, 0X8868, 0X99E1, 0XAB7A, 0XBAF3, //10
    0X5285, 0X430C, 0X7197, 0X601E, 0X14A1, 0X0528, 0X37B3, 0X263A, //11
    0XDECD, 0XCF44, 0XFDDF, 0XEC56, 0X98E9, 0X8960, 0XBBFB, 0XAA72, //12
    0X6306, 0X728F, 0X4014, 0X519D, 0X2522, 0X34AB, 0X0630, 0X17B9, //13
    0XEF4E, 0XFEC7, 0XCC5C, 0XDDD5, 0XA96A, 0XB8E3, 0X8A78, 0X9BF1, //14
    0X7387, 0X620E, 0X5095, 0X411C, 0X35A3, 0X242A, 0X16B1, 0X0738, //15
    0XFFCF, 0XEE46, 0XDCDD, 0XCD54, 0XB9EB, 0XA862, 0X9AF9, 0X8B70, //16
    0X8408, 0X9581, 0XA71A, 0XB693, 0XC22C, 0XD3A5, 0XE13E, 0XF0B7, //17
    0X0840, 0X19C9, 0X2B52, 0X3ADB, 0X4E64, 0X5FED, 0X6D76, 0X7CFF, //18
    0X9489, 0X8500, 0XB79B, 0XA612, 0XD2AD, 0XC324, 0XF1BF, 0XE036, //19
    0X18C1, 0X0948, 0X3BD3, 0X2A5A, 0X5EE5, 0X4F6C, 0X7DF7, 0X6C7E, //20
    0XA50A, 0XB483, 0X8618, 0X9791, 0XE32E, 0XF2A7, 0XC03C, 0XD1B5, //21
    0X2942, 0X38CB, 0X0A50, 0X1BD9, 0X6F66, 0X7EEF, 0X4C74, 0X5DFD, //22
    0XB58B, 0XA402, 0X9699, 0X8710, 0XF3AF, 0XE226, 0XD0BD, 0XC134, //23
    0X39C3, 0X284A, 0X1AD1, 0X0B58, 0X7FE7, 0X6E6E, 0X5CF5, 0X4D7C, //24
    0XC60C, 0XD785, 0XE51E, 0XF497, 0X8028, 0X91A1, 0XA33A, 0XB2B3, //25
    0X4A44, 0X5BCD, 0X6956, 0X78DF, 0X0C60, 0X1DE9, 0X2F72, 0X3EFB, //26
    0XD68D, 0XC704, 0XF59F, 0XE416, 0X90A9, 0X8120, 0XB3BB, 0XA232, //27
    0X5AC5, 0X4B4C, 0X79D7, 0X685E, 0X1CE1, 0X0D68, 0X3FF3, 0X2E7A, //28
    0XE70E, 0XF687, 0XC41C, 0XD595, 0XA12A, 0XB0A3, 0X8238, 0X93B1, //29
    0X6B46, 0X7ACF, 0X4854, 0X59DD, 0X2D62, 0X3CEB, 0X0E70, 0X1FF9, //30
    0XF78F, 0XE606, 0XD49D, 0XC514, 0XB1AB, 0XA022, 0X92B9, 0X8330, //31
    0X7BC7, 0X6A4E, 0X58D5, 0X495C, 0X3DE3, 0X2C6A, 0X1EF1, 0X0F78  //32
  ],
  crc16CcittStart = parseInt("FFFF", 16),
  crc = parseInt("FF", 16),
  xorVar = parseInt("FFFF", 16);

function getCrc16(buffData: Array<number>) {
  let crc16 = crc16CcittStart;
  for(let i = 0; i < buffData.length; i++) {
    crc16 = crcTable[(crc16 ^ buffData[i]) & crc] ^ (crc16 >> 8);
  }
  return (crc16 & xorVar) ^ xorVar;
}

function checkPacketCrc(packet: IPacket): boolean {
  
  const computedCRC = getCrc16(packet.bodyBytes);
  
  //console.log("Checking packet CRC...");
  //console.log("Packet transmitted CRC: " + packet.crc.toString(16));
  //console.log("Computed CRC: " + computedCRC.toString(16));
  
  return computedCRC === packet.crc;
  
}
