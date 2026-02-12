import {ParsedAsJson} from 'body-parser';
import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../auth/auth';
import {User} from '../../../../../models/postgres/user';

export class GetUserRoute extends Controller {

  constructor() {super({
    routeParams: [
      'id'
    ]
  });}

  protected handleRequest(params: any, req: IAuthRequest & ParsedAsJson, res: Response): Promise<any> {
    let user: User;
    return User.defaultFetchForQuery({id: params.id}, req, true)
    .then(u => {
      user = u;
      if (user === null) {
        return Promise.reject({code: 404, error: 'User not found: ' + params.id});
      } else {
        return user.defaultReadAclScope.testAccess(req.user, user);
      }
    })
    .then(isAuthorized => {
      if (isAuthorized){
        return Promise.resolve(user.toJSON());
      } else {
        return Promise.resolve(user.toPublicJSON());
      }
    });

  }
}
