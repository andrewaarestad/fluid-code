import {NextFunction, Request, Response} from 'express';
import * as passport from 'passport';
import {IVerifyOptions, Strategy as BearerStrategy} from 'passport-http-bearer';
import {Meter} from '../models/database/meter';
import {Token} from '../models/database/token';
import {User} from '../models/database/user';

import {BasicStrategy} from 'passport-http';
import {Controller} from 'ts-express-controller';

/**
 * @module Auth
 * @description Contains passport route authentication middleware
 */


export interface IFirmwareRequest extends Request {
  user: Meter;
}

passport.serializeUser((user: any, done: any) => {
  done(null, user);
});

passport.deserializeUser((user: any, done: any) => {
  done(null, user);
});

/**
 * Get a user for an authenticated-user Bearer token.
 */
// passport.use('authenticatedUserToken', new BearerStrategy({
//   passReqToCallback: true,
//   scope: 'authenticatedUserToken',
//   realm: 'all'
// }, (req: IAuthRequest, accessToken: string, callback: (error: any, user?: any, options?: IVerifyOptions | string) => void) => {
//   Token.getUserForTokenValue(accessToken, req)
//   .then(user => {
//     callback(null, user);
//   })
//   .catch(err => {
//     console.log('Auth error: ' + JSON.stringify(err));
//     callback(null, false, {message: 'Insufficient privileges', scope: 'adminUserToken'});
//   });
// }));


/**
 * Get an admin user for an authenticated-user Bearer token.
 */
passport.use('adminUserToken', new BearerStrategy({
  passReqToCallback: true,
  scope: 'adminUserToken',
  realm: 'all'
}, (req: Request, accessToken: string, callback: (error: any, user?: any, options?: IVerifyOptions | string) => void) => {
  Token.getUserForTokenValue(accessToken)
  .then(user => {
    if (user.isAdmin()) {
      callback(null, user);
    } else {
      callback(null, false, {message: '403', scope: 'adminUserToken'});
    }
  })
  .catch(err => {
    callback(null, false, {message: err, scope: 'adminUserToken'});
  });
}));


/**
 * Get an admin user for an authenticated-user Bearer token.
 */
// passport.use('firmwareUserToken', new BearerStrategy({
//   passReqToCallback: true,
//   scope: 'firmwareUserToken',
//   realm: 'all'
// }, (req: IAuthRequest, accessToken: string, callback: (error: any, user?: any, options?: IVerifyOptions | string) => void) => {
//   Meter.where<Meter>({particleId: accessToken}).fetchIgnoringReadAcl()
//   .then(meter => {
//     if (!meter) {
//       callback(null, false, {message: '403', scope: 'firmwareUserToken'});
//     } else {
//       callback(null, meter);
//     }
//   });
// }));

passport.use('dashboard-basic-auth', new BasicStrategy(
  function(email, password, callback){

    User.defaultFetchForQuery({email})
    .then(user => {
      if (!user){
        console.log('User not found: ' + email);
        callback(null, false);
      } else {
        user.verifyPassword(password)
        .then(isMatch => {
          if (isMatch) {
            if (user.isAdmin()){
              console.log('Dashboard auth success.');
              callback(null, user);
            } else {
              console.log('User is not admin.');
              callback(null, false);
            }
          } else {
            console.log('incorrect password');
            callback(null, false);
          }
        })
        .catch(callback);
      }
    })
    .catch(callback);
  }
));

export class Auth {
  // public static authenticatedUser = handlerGenerator('authenticatedUserToken');
  public static adminUser = handlerGenerator('adminUserToken');
  // public static firmwareUser = handlerGenerator('firmwareUserToken');
  // public static apiKeyUser = handlerGenerator('apiKeyUser');
  public static dashboardBasicAuth = passport.authenticate('dashboard-basic-auth');
}


/**
 * Authorization handler generator.
 *
 * @param strategy - String or Array of strategies to use.
 * @returns {Function}
 */
function handlerGenerator(strategy: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate(strategy, (error: any, user?: any, options?: IVerifyOptions | string) => {
      if (error) {
        Controller.errResponse(req, res, 'Auth')({code: 500, error});
      } else if (options !== undefined && typeof options === 'string' && options.indexOf('error_description="403"') !== -1) {
        Controller.errResponse(req, res, 'Auth')({code: 403, error: 'Unauthorized.'});
      } else if (!user) {
        console.log('Auth failed for route: ' + req.url);
        Controller.errResponse(req, res, 'Auth')({code: 401, error: 'Authentication failure.'});
      } else {
        req.user = user;
        next();
      }
    })(req, res, next);
  };
}

