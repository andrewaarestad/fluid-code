
import {Task} from 'ts-kue-worker';
import {AmazonDynamo} from '../interfaces/amazon-dynamo';
import {P1Firmware} from '../interfaces/p1-firmware';
import {Meter} from '../models/database/meter';
import {IDynamoRecord} from '../models/local/dynamo-record';

// Fetched data has the format:
// {
//   "Items":
//     [
//       {
//         "flows":
//           [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
//         "startTime": 1503680896,
//         "signalStrength": 0,
//         "endTime": 1503681165,
//         "gallons": -311049,
//         "signalStrengthMetric": 234,
//         "particleVersion": "0.6.2",
//         "meterVersion": 1968,
//         "accumulator": -304406,
//         "particleId": "3c0024000647343337373737",
//         "firmwareVersion": 10
//       }
//     ],
//   "Count": 1,
//   "ScannedCount": 1
// }

interface IUploadRawDataToDynamoTaskTaskParams {
  meterId: number,
  particleId: string,
  uploadedData: any
}

export class UploadRawDataToDynamoTask extends Task {

  public static maxConcurrent = 1;

  // private uploadedData: any;
  // private parsedUploadedData: IDynamoRecord | null = null;

  public static build(serializedParams: IUploadRawDataToDynamoTaskTaskParams): Promise<UploadRawDataToDynamoTask> {
    let parsedUploadedData: IDynamoRecord | null = null;
    const record = P1Firmware.parseUploadedData(serializedParams.uploadedData, serializedParams.particleId);
    if (record) {
      parsedUploadedData = record;
    }

    if (serializedParams.meterId && serializedParams.particleId && parsedUploadedData) {
      let p2 = parsedUploadedData;

      const task = new UploadRawDataToDynamoTask(serializedParams, p2);
      return Promise.resolve(task);

    } else {
      return Promise.reject(new Error('Invalid task: ' + JSON.stringify(serializedParams)));
    }
  }


  constructor(public serializedParams: IUploadRawDataToDynamoTaskTaskParams, private parsedUploadedData: IDynamoRecord) {
    super();
  }

  public workerRun() {
    // console.log('ProcessMeterRawDataTask for meter: ' + this.meterId);

    // 1.  Fetch meter

    const start = new Date().getTime();

    return Meter.where<Meter>({id: this.serializedParams.meterId}).fetchIgnoringReadAcl()
    .then(meter => {
      return meter ? Promise.resolve(meter) : Promise.reject(new Error('Meter not found: ' + this.serializedParams.meterId));
    })
    .then(() => {

      // console.log('Uploaded to S3: ' + this.meter.particleId);

      // 2.  Remove data from Dynamo

      // console.log('Removing data from Dynamo...');
      return AmazonDynamo.uploadDataSet(this.parsedUploadedData);
      // return AmazonDynamo.removeMeterData(this.meter.particleId, this.meterData);
      //console.log('Skipping remove from dynamo...');
      // return Promise.resolve();

    })
    .then(() => {

      return Promise.resolve({
        success: true,
        consoleMessage: 'uploaded data in ' + (new Date().getTime() - start) + ' ms'
      });
    });


  }
}

