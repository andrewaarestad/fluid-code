import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../auth/auth';
import {ForgotPasswordToken} from '../../../../models/postgres/forgot-password-token';
import {User} from '../../../../models/postgres/user';

export class ForgotPasswordRoute extends Controller {

  constructor() {super({
    queryParams: [
      'email'
    ]
  });}

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {
    let existingUser: User;
    params.email = params.email.toLowerCase();
    return Promise.resolve().then(() => {
      return User.where<User>({email: params.email}).fetchIgnoringReadAcl({withRelated: [User.relationships.forgotPasswordTokens]});
    })
    .then(u => {
      existingUser = u;
      if (existingUser === null){
        return Promise.reject({code: 400, error: 'Email \'' + params.email + '\' not found.'});
      } else {
        if (existingUser.loadedForgotPasswordTokens.length > 0){
          req.user = existingUser;
          return existingUser.loadedForgotPasswordTokens.at(0).resetValue(req);
        } else {
          return ForgotPasswordToken.generateForRequestAndUser(req, existingUser);
        }
      }
    })
    // .then(token => {
    //   return new SendGridService().sendForgotPasswordEmail(existingUser, token);
    // })
    .then(result => {
      return Promise.resolve({
        message: 'Password reset email sent (STUB).'
      });
    });
  }
}
