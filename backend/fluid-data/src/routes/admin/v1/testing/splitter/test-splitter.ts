import moment = require('moment');
import {MeterDataAlgorithms} from '../../../../../algorithms/meter-data';
import {IDynamoRecord} from '../../../../../models/local/dynamo-record';

export class TestSplitter {


  public static doTest(){

    const start = moment().startOf('hour');

    const totalGallons = 50;
    const idealGallonsPerSecond = totalGallons / 300;

    const flows = [];
    for (let ii=0; ii<300; ii++){
      const gallonsPerMinute = idealGallonsPerSecond * 60;
      flows.push(gallonsPerMinute);
    }

    const testRecord: IDynamoRecord = {
      firmwareVersion: 1,
      particleVersion: 2,
      meterVersion: 3,
      startTimeUnixMs: start.subtract(2, 'minute').toDate().getTime(),
      endTimeUnixMs: start.add(3, 'minute').toDate().getTime() - 1,
      signalStrengthMetric: 4,
      signalStrength: 1555555,
      accumulator: 100,
      gallons: totalGallons,
      flows,
      particleId: 'asdf',
      endingTemperature: 13
    };

    const split = MeterDataAlgorithms.splitSingleDataPacket(testRecord, 'hour');

    console.log('Split data into two packets: ');
    console.log('First: ' + JSON.stringify(split.first, null, 2));
    console.log('Second: ' + JSON.stringify(split.second, null, 2));

    console.log('first: gallons: ' + split.first.gallons + ', flowCount: ' + split.first.flows.length);
    console.log('second: gallons: ' + split.second.gallons + ', flowCount: ' + split.second.flows.length);


  }

}
