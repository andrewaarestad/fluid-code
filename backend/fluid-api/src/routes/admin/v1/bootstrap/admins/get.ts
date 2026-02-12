import {ParsedAsJson} from 'body-parser';
import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../auth/auth';
import {Admin} from '../../../../../models/postgres/admin';

export class AdminBootstrapQueryRoute extends Controller {

  constructor() {
    super();
  }
  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {

    return Admin.where<Admin>({}).fetchAllIgnoringReadAcl({withRelated: [Admin.relationships.user]});
  }

}
