import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../auth/auth';
import {ForgotPasswordToken} from '../../../../models/postgres/forgot-password-token';
import {User} from '../../../../models/postgres/user';

export class ResetPasswordRoute extends Controller {

  constructor() {super({
    bodyParams: [
      'token',
      'password'
    ]
  });}

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {
    let token: ForgotPasswordToken;
    return Promise.resolve().then(() => {
      console.log('Searching for token: ' + params.token);
      return ForgotPasswordToken.where<ForgotPasswordToken>({value: params.token}).fetchIgnoringReadAcl({withRelated: [ForgotPasswordToken.relationships.user]});
    })
    .then(t => {
      token = t;
      if (token === null) {
        return Promise.reject({code: 403, error: 'Invalid token.'});
      } else if (token.expirationDate.getTime() < new Date().getTime()) {
        return Promise.reject({code: 403, error: 'That token is expired.'});
      } else if (token.usedAt !== null) {
        return Promise.reject({code: 403, error: 'That token has already been used.'});
      } else {
        const user: User = token.loadedUser;
        user.password = params.password;
        req.user = user;
        console.log('Saving user: ' + JSON.stringify(user));
        return user.saveForUser(req.user);
      }
    })
    .then(user => {
      token.usedAt = new Date();
      return token.saveForUser(req.user);
    })
    // .then(() => {
    //   return new SendGridService().sendPasswordWasResetEmail(token.loadedUser);
    // })
    .then(() => {
      return Promise.resolve({message: 'Password reset.'});
    });
  }
}
