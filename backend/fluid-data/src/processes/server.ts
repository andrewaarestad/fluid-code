import * as express from 'express';
import { Postgres } from '../interfaces/postgres';
import { Routes } from '../routes/routes';
import { Middleware } from '../util/middleware';

export class Server {

  public app: express.Application;

  public static bootstrap(): Server {
    return new Server();
  }

  constructor() {
    this.app = express();

    Postgres.start();

    Middleware.registerCustomMiddleware(this.app);
    Routes.register(this.app);

  }

}
