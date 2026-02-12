import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../auth/auth';
import {Admin} from '../../../../../models/postgres/admin';

export class AdminBootstrapPostRoute extends Controller {

  constructor() {
    super({
      bodyParams: [
        'userId'
      ]
    });
  }
  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {

    return new Admin(req.body).saveIgnoringWriteAcl();
  }

}
