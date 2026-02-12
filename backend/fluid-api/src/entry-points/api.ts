

if (process.argv[2] === 'local') {
  console.log('Running server in local mode, injecting environment variables...');
  require('../../local.env');
}
else {
  //require ('newrelic');
}


import * as http from 'http';
import {Server} from '../server/server';

const requiredEnvVars = [
  'SERVER_DOMAIN',
  'USE_SSL',
  'PORT',
  'ENVIRONMENT_DESCRIPTOR',
  'POSTGRES_URL',
  'ADMIN_EMAIL',
  'PARTICLE_PRODUCT_ID',
  'PARTICLE_ACCESS_TOKEN',
  'ADMIN_EMAIL',
  'ALLOW_BOOTSTRAP',
  'EMAIL_FROM_ADMIN_NAME',
  'S3_FIRMWARE_IAM_KEY_ID',
  'S3_FIRMWARE_IAM_SECRET',
  'S3_FIRMWARE_REGION',
  'S3_FIRMWARE_BUCKET',
  'DYNAMO_ENDPOINT',
  'DYNAMO_IAM_KEY_ID',
  'DYNAMO_IAM_SECRET',
  'DYNAMO_REGION',
  'DYNAMO_TABLENAME'
];

requiredEnvVars.forEach(variable => {
  if (process.env[variable] === undefined) {
    console.log(variable + ' environment variable not found, terminating server...');
    process.exit(1);
  }
});

/**
 * Normalize a port into a number, string, or false.
 */
const normalizePort = (val: string) => {
  const port = parseInt(val, 10);

  if (isNaN(port)) {
    // named pipe
    return val;
  }

  if (port >= 0) {
    // port number
    return port;
  }

  return false;
};


//create http server
const httpPort = normalizePort(process.env.PORT as string);
const app = Server.bootstrap().app;
app.set('port', httpPort);
const httpServer = http.createServer(app);


process.env.SERVER_URL = (process.env.USE_SSL === 'true' ? 'https' : 'http') + '://' + process.env.SERVER_DOMAIN;


//debug("Listening...");
//listen on provided ports
httpServer.listen(httpPort);

//add error handler
httpServer.on('error', (error: any) => {
  if (error.syscall !== 'listen') {
    throw error;
  }

  // const addr = httpServer.address();
  // const bind = typeof addr === "string"
  //   ? "Pipe " + addr
  //   : "Port " + addr.port;

  // handle specific listen errors with friendly messages
  switch (error.code) {
    case 'EACCES':
      console.error('Requires elevated privileges');
      process.exit(1);
      break;
    case 'EADDRINUSE':
      console.error('Address is already in use');
      process.exit(1);
      break;
    default:
      throw error;
  }
});

//start listening on port
httpServer.on('listening', () => {
  const addr = httpServer.address();
  const bind = typeof addr === 'string'
    ? addr
    : addr.port;
  console.log('Server running at ' + process.env.SERVER_URL + ':' + bind);
});

