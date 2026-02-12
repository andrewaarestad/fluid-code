import {AmazonDynamo} from '../interfaces/amazon-dynamo';
import {IDynamoRecord} from '../models/local/dynamo-record';

export class DataQueries {
  public static queryRawData(particleId: string, timeWindowMinutes?: number, endTimeUnixMs?: string | number, startTimeUnixMs?: string | number, verbose?: boolean) {

    if (timeWindowMinutes && endTimeUnixMs && startTimeUnixMs) {
      return Promise.reject({code: 400, error: 'Specify at most two of timeWindowMinutes, endTimeUnixMs, and startTimeUnixMs'});
    }


    let queryEndTimeUnixMs = new Date().getTime();
    if (endTimeUnixMs) {
      if (typeof endTimeUnixMs === 'string') {
        queryEndTimeUnixMs = parseFloat(endTimeUnixMs);
      } else {
        queryEndTimeUnixMs = endTimeUnixMs;
      }
    }
    let queryStartTimeUnixMs = queryEndTimeUnixMs - 24 * 3600 * 1000;
    if (startTimeUnixMs) {
      if (typeof startTimeUnixMs === 'string') {
        queryStartTimeUnixMs = parseFloat(startTimeUnixMs);
      } else {
        queryStartTimeUnixMs = startTimeUnixMs;
      }
    }

    if (timeWindowMinutes) {
      if (startTimeUnixMs) {
        queryEndTimeUnixMs = queryStartTimeUnixMs + timeWindowMinutes * 60 * 1000;
      } else {
        queryStartTimeUnixMs = queryEndTimeUnixMs - timeWindowMinutes * 60 * 1000;
      }
    }

    console.log('querying data in window [' + queryStartTimeUnixMs + ',' + queryEndTimeUnixMs + '] = ' + (queryEndTimeUnixMs - queryStartTimeUnixMs) / 60000 + ' minutes');

    return AmazonDynamo.queryData(particleId, queryStartTimeUnixMs, queryEndTimeUnixMs)
    .then(result => {


      if (result.Items) {

        if (verbose) {
          console.log('building data set from ' + result.Items.length + ' records');
        }

        const flows: Array<Array<number>> = [];
        const header = [['timestamp','flow']];

        let records: Array<IDynamoRecord> = result.Items as Array<IDynamoRecord>;

        records.forEach(record => {
          let timestamp = record.startTimeUnixMs;

          if (verbose) {
            console.log('appending data set with start time ' + timestamp + ' with ' + record.flows.length + ' flows.');
          }

          record.flows.forEach((flow: number) => {
            flows.push([timestamp, flow]);
            timestamp += 1000;
          });
        });

        return Promise.resolve(header.concat(flows as any));
      } else {
        return Promise.reject({code: 500, error: 'Couldnt get flows from db'});
      }

    });


  }
}
