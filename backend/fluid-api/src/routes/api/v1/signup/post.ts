import e = require('express');
import {Keygen} from 'hc-utilities';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../auth/auth';
import {Client} from '../../../../models/postgres/client';
import {Company} from '../../../../models/postgres/company';
import {Token} from '../../../../models/postgres/token';
import {User} from '../../../../models/postgres/user';

export class SignupRoute extends Controller {

  constructor() {super({
    bodyParams: [
      'user'
    ],
    queryParams: [
      'clientKey'
    ]
  });}

  protected handleRequest(params: any, req: IAuthRequest, res: e.Response): Promise<any> {
    const userParams = params.user;
    const companyParams = req.body.company || {};
    let user: User;
    let client: Client;
    let company: Company;
    if (userParams.email === undefined){
      return Promise.reject({code: 400, error: 'Parameter \'email\' required on \'user\' object.'});
    } else if (userParams.password === undefined){
      return Promise.reject({code: 400, error: 'Parameter \'password\' required on \'user\' object.'});
    } else if (userParams.firstName === undefined){
      return Promise.reject({code: 400, error: 'Parameter \'firstName\' required on \'user\' object.'});
    } else if (userParams.lastName === undefined){
      return Promise.reject({code: 400, error: 'Parameter \'lastName\' required on \'user\' object.'});
    } else {
      userParams.email = userParams.email.toLowerCase();
      return Promise.resolve().then(() => {
        return User.defaultFetchForQuery({email: userParams.email}, req, true);
      })
      .then(existingUser => {
        if (existingUser !== null) {
          return Promise.reject({code: 400, error: 'Email \'' + userParams.email + '\' is already in use.'});
        } else {
          //console.log('Finding client: ' + params.clientKey);
          return Client.where<Client>({key: params.clientKey}).fetchIgnoringReadAcl();
        }
      })
      .then(c => {
        client = c;
        if (client === null) {
          return Promise.reject({code: 403, error: new Error('Invalid Client')});
        } else {
          return User.create(userParams).saveForUser(req.user);
        }
      })
      .then(u => {
        user = u;
        req.user = user;
        companyParams.name = companyParams.name || user.displayName;
        companyParams.userId = user.id;
        return new Company(companyParams).saveForUser(req.user);
      })
      .then(c => {
        company = c;
        return new Token({
          userId: req.user.id,
          clientId: client.id,
          value: Keygen.uid(80)
        }).saveForUser(req.user);
      })
      .then(token => {
        return Promise.resolve({
          user,
          company,
          token: token.value
        });
      });
    }

  }
}
