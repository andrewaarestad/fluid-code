import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../auth/auth';
import {UsersQueries} from '../../../../queries/users';

export class QueryUsersRoute extends Controller {

  constructor() {super({
    routeParams: []
  });}

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {


    return UsersQueries.queryUsersWithMeters(req);


  }
}
