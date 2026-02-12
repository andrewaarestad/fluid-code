import * as express from 'express';
import * as path from 'path';
import { Postgres } from '../interfaces/postgres';
import { Routes } from '../routes/routes';
import { Middleware } from './middleware';

export class Server {

  public app: express.Application;

  public static bootstrap(): Server {
    return new Server();
  }

  constructor() {
    this.app = express();

    Server.setupDatabase();
    this.config();
    this.middleware();

    Routes.register(this.app);
  }

  private static setupDatabase(){
    Postgres.start();
  }

  private config() {
    this.app.use(express.static(path.join(__dirname, 'public')));
    //this.app.use(errorHandler());
  }

  private middleware() {
    Middleware.registerCustomMiddleware(this.app);
  }

}
