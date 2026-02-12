"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
if (process.argv[2] === 'local') {
    console.log('Running server in local mode, injecting environment variables...');
    require('../../local.env');
}
else {
    //require ('newrelic');
}
const http = require("http");
const server_1 = require("../server/server");
const requiredEnvVars = [
    'SERVER_DOMAIN',
    'USE_SSL',
    'PORT',
    'ENVIRONMENT_DESCRIPTOR',
    'POSTGRES_URL',
    'REDIS_URL',
    'AGRICHARTS_API_KEY',
    'S3_IAM_KEY_ID',
    'S3_IAM_SECRET',
    'S3_PROFILE_PICS_BUCKET',
    'S3_REGION'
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
const normalizePort = (val) => {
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
const httpPort = normalizePort(process.env.PORT);
const app = server_1.Server.bootstrap().app;
app.set('port', httpPort);
const httpServer = http.createServer(app);
process.env.SERVER_URL = (process.env.USE_SSL === 'true' ? 'https' : 'http') + '://' + process.env.SERVER_DOMAIN;
//debug("Listening...");
//listen on provided ports
httpServer.listen(httpPort);
//add error handler
httpServer.on('error', (error) => {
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
    // var bind = typeof addr === "string"
    //   ? "pipe " + addr
    //   : "port " + addr.port;
    console.log('Server running at ' + process.env.SERVER_URL + ':' + addr.port);
});
//# sourceMappingURL=api.js.map