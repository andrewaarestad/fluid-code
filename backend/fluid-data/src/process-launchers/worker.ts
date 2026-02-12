

if (process.argv[2] === 'local') {
  console.log('Running worker in local mode, injecting environment variables...');
  require('../../local.env');
}
else {
  //require ('newrelic');
}

import {Worker} from '../processes/worker';

const requiredEnvVars = [
  'SERVER_DOMAIN',
  'USE_SSL',
  'PORT',
  'ENVIRONMENT_DESCRIPTOR',
  'POSTGRES_URL',
  'REDIS_URL',
  'DYNAMO_IAM_KEY_ID',
  'DYNAMO_IAM_SECRET',
  'DYNAMO_REGION',
  'DYNAMO_ENDPOINT',
  'DYNAMO_TABLENAME',
  'S3_IAM_KEY_ID',
  'S3_IAM_SECRET',
  'S3_REGION',
  'S3_RAW_DATA_BUCKET_NAME',
  'AWS_SES_KEY',
  'AWS_SES_SECRET',
  'AWS_SES_REGION'
];

requiredEnvVars.forEach(variable => {
  if (process.env[variable] === undefined) {
    console.log(variable + ' environment variable not found, terminating server...');
    process.exit(1);
  }
});

process.env.SERVER_URL = (process.env.USE_SSL === 'true' ? 'https' : 'http') + '://' + process.env.SERVER_DOMAIN;


new Worker().start()
.then(() =>{
  // console.log('Worker started.');
})
.catch(err => {
  console.log('Error starting worker: ' + JSON.stringify(err));
});

