import e = require('express');
import {Controller} from 'ts-express-controller';
import {IUserRequest} from '../../../../auth/IUserRequest';
import {AmazonDynamo} from '../../../../interfaces/amazon-dynamo';
import {IDynamoRecord} from '../../../../models/local/dynamo-record';


export class QueryDataRoute extends Controller {

  constructor(){
    super({
      queryParams: [
        'particleId'
      ]
    });
  }

  protected handleRequest(params: any, req: IUserRequest, res: e.Response) {

    const timeWindowMinutes: number = req.query.timeWindowMinutes;
    const endTimeUnixMs: number = req.query.endTimeUnixMs;
    const startTimeUnixMs: number = req.query.startTimeUnixMs;


    if (timeWindowMinutes && endTimeUnixMs && startTimeUnixMs) {
      return Promise.reject({code: 400, error: 'Specify at most two of timeWindowMinutes, endTimeUnixMs, and startTimeUnixMs'});
    }


    let queryEndTimeUnixMs = endTimeUnixMs || new Date().getTime();
    let queryStartTimeUnixMs = startTimeUnixMs || endTimeUnixMs - 24 * 3600 * 1000;

    if (timeWindowMinutes) {
      if (startTimeUnixMs) {
        queryEndTimeUnixMs = queryStartTimeUnixMs + timeWindowMinutes * 60 * 1000;
      } else {
        queryStartTimeUnixMs = queryEndTimeUnixMs - timeWindowMinutes * 60 * 1000;
      }
    }

    console.log('querying data in window [' + queryStartTimeUnixMs + ',' + queryEndTimeUnixMs + '] = ' + (queryEndTimeUnixMs - queryStartTimeUnixMs) / 60000 + ' minutes');

    return AmazonDynamo.queryData(params.particleId, queryStartTimeUnixMs, queryEndTimeUnixMs)
    .then(result => {

      if (result.Items) {

        const flows: Array<Array<number>> = [];
        const header = [['timestamp','flow']];

        let records: Array<IDynamoRecord> = result.Items as Array<IDynamoRecord>;

        records.forEach(record => {
          let timestamp = record.startTimeUnixMs;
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
