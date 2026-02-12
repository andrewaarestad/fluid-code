// import * as AWS from 'aws-sdk';
//import Dynamo = require('aws-sdk/clients/dynamodb');
import {Credentials, DynamoDB} from 'aws-sdk';
// import {Meter} from '../models/database/meter';
import {IDynamoRecord} from '../models/local/dynamo-record';
// import {PromiseQueue} from '../util/promise_queue';

export class AmazonDynamo {

  public static uploadDataSet(data: IDynamoRecord | null) {

    if (data) {

      return this.buildDocumentClient().put({
        TableName: process.env.DYNAMO_TABLENAME as string,
        Item: data as any
      }).promise()
      .then(result => {
        return Promise.resolve();
      });
    } else {
      return Promise.resolve();
    }

  }


  public static queryData(particleId: string, startTimeUnixMs: number, endTimeUnixMs: number) {


    return this.buildDocumentClient().query({
      TableName: process.env.DYNAMO_TABLENAME as string,
      KeyConditionExpression: '#particleId = :pppp and startTimeUnixMs between :t1 and :t2',
      ExpressionAttributeNames:{
        '#particleId': 'particleId'
      },
      ExpressionAttributeValues: {
        ':pppp': particleId,
        ':t1': startTimeUnixMs,
        ':t2': endTimeUnixMs
      }
    }).promise();

  }


  // public static fetchMeterData(meter: Meter) {
  //
  //   return this.buildDocumentClient().query({
  //     TableName: process.env.DYNAMO_TABLENAME as string,
  //     KeyConditionExpression: 'particleId = :particleId',
  //     ExpressionAttributeValues: {
  //       ':particleId': meter.particleId
  //     }
  //   }).promise()
  //   .then(result => {
  //     return Promise.resolve(result);
  //   });
  // }

  // public static removeMeterData(particleId: string, meterData: DynamoDB.DocumentClient.QueryOutput): Promise<any> {
  //
  //   if (!meterData.Items){
  //     return Promise.resolve();
  //   } else if (meterData.Items.length === 0){
  //     return Promise.resolve();
  //   } else {
  //
  //     // console.log('Starting deletion from Dynamo');
  //
  //     const queue = new PromiseQueue(1);
  //
  //     // const numDeletions = meterData.Items.length;
  //
  //     return queue.runAllPromiseFunctions(meterData.Items.map(item => {
  //       return () => {
  //
  //         const deleteParams = {
  //           TableName: process.env.DYNAMO_TABLENAME as string,
  //           Key:{
  //             particleId,
  //             startTimeUnixMs: item.startTimeUnixMs
  //           }
  //         };
  //
  //         // console.log('Deleting dynamo data with params: ' + JSON.stringify(deleteParams));
  //
  //         return this.buildDocumentClient().delete(deleteParams).promise();
  //       };
  //     }))
  //     .then(() => {
  //       // console.log('Deleted ' + numDeletions + ' dynamo records for meter ' + particleId);
  //       return Promise.resolve();
  //     });
  //
  //
  //   }
  //
  // }

  private static buildDocumentClient(): DynamoDB.DocumentClient {
    return new DynamoDB.DocumentClient({
      endpoint: process.env.DYNAMO_ENDPOINT,
      region: process.env.DYNAMO_REGION,
      credentials: new Credentials(process.env.DYNAMO_IAM_KEY_ID as string, process.env.DYNAMO_IAM_SECRET as string)
    });
  }

}
