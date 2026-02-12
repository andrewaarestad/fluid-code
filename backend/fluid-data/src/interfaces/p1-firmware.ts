import {IDynamoRecord} from '../models/local/dynamo-record';

export class P1Firmware {


  /**
   * Expect:
   * {
	"v": {
		"f": 10,
		"p": "0.6.2",
		"m": 1
	},
    "d": {
	    "t1": 1234,
	    "t2": 4332,
	    "s": 4,
	    "sr": 154234,
	    "a": 7456,
	    "g": 154,
    	"f": [
    		1,1,2,1,2,2,1,2,2,1,2,2,1,1,2,1,4,1,1,2,1
    	]
    }
}
   * @param data
   * @param particleId
   * @returns {IDynamoRecord}
   */
  public static parseUploadedData(data: any, particleId: string): IDynamoRecord | null {

    if (!data || data.v === undefined || data.d === undefined) {
      console.log('Warning, invalid upload data: ', JSON.stringify(data));
      return null;
    } else {
      return {
        firmwareVersion: data.v.f,
        particleVersion: data.v.p,
        meterVersion: data.v.m,
        startTimeUnixMs: data.d.t1 * 1000,
        endTimeUnixMs: data.d.t2 * 1000,
        signalStrengthMetric: data.d.s,
        signalStrength: data.d.sr,
        accumulator: data.d.a,
        gallons: data.d.g,
        flows: data.d.f,
        particleId,
        endingTemperature: data.d.t
      };
    }

  }
}
