
import S3 = require('aws-sdk/clients/s3');
import {GetObjectOutput} from 'aws-sdk/clients/s3';
import {AmazonS3} from '../interfaces/amazon-s3';


require('../../keys/production-keys');


class Migrator {
  public processSingleFile(s3Object: S3.Object){


    const key = s3Object.Key;

    if (!key) {
      return Promise.reject(new Error('Invalid s3 object: ' + JSON.stringify(s3Object, null, 2)));
    }

    const parts = key.split('/');

    if (parts.length !== 2) {
      return Promise.reject(new Error('Invalid s3 key: ' + key));
    }

    const particleId = parts[0];
    const filename = parts[1];

    console.log('Downloading a file for meter ' + particleId + ': ' + filename);

    return AmazonS3.downloadFile(key)
    .then(result => {
      // console.log('Downloaded: ', result);

      return Migrator.parseS3Download(result);

    })
    .then(fileJson => {
      console.log('File JSON: ' + JSON.stringify(fileJson, null, 2));
      return Promise.resolve();
    });


  }

  private static parseS3Download(result: GetObjectOutput) {

    const file = result.Body;
    if (!file) {
      return Promise.reject(new Error('Invalid download: ' + result));
    }
    const fileString = file.toString();

    return new Promise((resolve, reject) => {
      try {
        const json = JSON.parse(fileString);
        resolve(json);
      } catch(err) {
        reject(err);
      }
    });
  }
}

/**
 * { Key: '1c0039000647343337373737/1513117881000-1513118072000.json',
       LastModified: 2017-12-12T22:56:55.000Z,
       ETag: '"ffee8495508e92ee2a4f22e88a0f335a"',
       Size: 892,
       StorageClass: 'STANDARD',
       Owner: [Object] }

 * @param key
 */


const migrator = new Migrator();


AmazonS3.listBucket(process.env.S3_RAW_DATA_BUCKET_NAME as string)
.then(result => {
  // console.log('S3 result: ', result);

  if (result.Contents) {

    return migrator.processSingleFile(result.Contents[0]);
  } else {
    console.log('No results to process.');
    return Promise.resolve();
  }

});
