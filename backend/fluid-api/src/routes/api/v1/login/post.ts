import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../auth/auth';
import {Client} from '../../../../models/postgres/client';
import {Token} from '../../../../models/postgres/token';
import {User} from '../../../../models/postgres/user';

export class BearerTokenLogin extends Controller {
  constructor() {super({
    bodyParams: [
      'email',
      'password',
      'clientKey'
    ]
  });}
  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {
    params.email = params.email.toLowerCase();
    let client: Client;
    console.log('Logging in');
    return Promise.resolve().then(() => {
      return User.defaultFetchForQuery({email: params.email}, req, true);
    })
    .then(user => {
      if (user === null) {
        console.log('User not found: ' + params.email);
        return Promise.reject({code: 404, error: 'User account not found.'});
      } else {
        req.user = user;
        return req.user.verifyPassword(params.password);
      }
    })
    .then(isMatch => {
      return isMatch ? Promise.resolve() : Promise.reject({code: 401, error: new Error('Incorrect password.')});
    })
    .then(() => {
      // Login was successful if we made it here
      return Client.where<Client>({key: params.clientKey}).fetchIgnoringReadAcl();
    })
    .then((c) => {
      client = c;
      if (client === null){
        return Promise.reject({code: 403, error: 'Invalid client key.'});
      } else {
        return Token.where<Token>({userId: req.user.id, clientId: client.id}).fetchIgnoringReadAcl();
      }
    })
    .then(existingToken => {
      return existingToken ? Promise.resolve(existingToken) : Token.create(req.user.id, client.id).saveForUser(req.user);
    })
    .then(token => {
      return Promise.resolve({token: token.value, user: req.user});
    });
  }
}
