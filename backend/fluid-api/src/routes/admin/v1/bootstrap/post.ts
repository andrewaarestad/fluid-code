import {ParsedAsJson} from 'body-parser';
import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../auth/auth';
import {Admin} from '../../../../models/postgres/admin';
import {Client} from '../../../../models/postgres/client';
import {Token} from '../../../../models/postgres/token';
import {IBootstrappedUser, User} from '../../../../models/postgres/user';

export class BootstrapRoute extends Controller {


  constructor() {
    super();
  }

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {

    if (process.env.ALLOW_BOOTSTRAP !== 'true') {
      return Promise.reject({code: 403, error: 'Action not allowed.'});
    } else {
      let clients: any;
      let userData: IBootstrappedUser;
      let admin: Admin;
      let token: Token;
      return User.createForBootstrap(req)
      .then(u => {
        userData = u;
        return new Admin({
          userId: userData.user.id
        }).saveForUser(req.user);
      })
      .then(a => {
        admin = a;
        return Client.bootstrap(req);
      })
      .then(c => {
        clients = c;
        return Promise.resolve({
          adminUser: userData.user,
          adminPassword: userData.password,
          clients
        });
      });
    }

  }


}

