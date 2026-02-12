
import {Credentials} from 'aws-sdk';
import S3 = require('aws-sdk/clients/s3');
import {GetObjectOutput, ListObjectsOutput} from 'aws-sdk/clients/s3';
import {IDynamoRecord} from '../models/local/dynamo-record';

enum S3Action {
  Put = 'putObject',
  Get = 'getObject'
}

enum S3ACL {
  PublicRead = 'public-read'
}

export class AmazonS3 {

  public static uploadDataForMeter(particleId: string, data: Array<IDynamoRecord>): Promise<any> {
    data = data || [];
    if (data.length === 0){
      return Promise.resolve();
    } else {
      return new S3({
        credentials: this.buildCredentials(),
        region: process.env.S3_REGION
      }).upload({
        Bucket: process.env.S3_RAW_DATA_BUCKET_NAME as string,
        Key: particleId + '/' + data[0].startTimeUnixMs + '-' + data[data.length - 1].endTimeUnixMs + '.json',
        Body: JSON.stringify(data)
      }).promise();
    }
  }

  public static getDownloadLink(storageKey: string): Promise<string> {

    return AmazonS3.getPresignedRequest(S3Action.Get, storageKey, process.env.S3_FIRMWARE_BUCKET as string);

  }

  public static listBucket(bucketName: string): Promise<ListObjectsOutput> {
    return new S3({
      credentials: this.buildCredentials(),
      region: process.env.S3_REGION,
      params: {
        Bucket: bucketName
      }
    }).listObjects().promise();
  }

  public static downloadFile(key: string): Promise<GetObjectOutput> {
    return new S3({
      credentials: this.buildCredentials(),
      region: process.env.S3_REGION,
      params: {
        Bucket: process.env.S3_RAW_DATA_BUCKET_NAME,
        Key: key
      }
    }).getObject().promise();
  }

  private static buildCredentials() {
    return new Credentials(process.env.S3_IAM_KEY_ID as string, process.env.S3_IAM_SECRET as string);
  }

  private static getPresignedRequest(action: S3Action, fileName: string, bucket: string, acl?: S3ACL): Promise<string> {
    return new Promise((resolve, reject) => {
      const s3Params = {
        //ACL: acl,
        Bucket: bucket,
        Key: fileName,
        Expires: 600//,
        //ContentType: 'application/octet-stream'
      };
      console.log('S3 params: ' + JSON.stringify(s3Params));
      new S3({
        credentials: new Credentials(process.env.S3_FIRMWARE_IAM_KEY_ID as string, process.env.S3_FIRMWARE_IAM_SECRET as string),
        region: process.env.S3_FIRMWARE_REGION
      }).getSignedUrl(action, s3Params, (err: Error, data: any) => {
        if (err) {
          reject(err);
        } else {
          resolve(data);
        }
      });
    });
  }
}
