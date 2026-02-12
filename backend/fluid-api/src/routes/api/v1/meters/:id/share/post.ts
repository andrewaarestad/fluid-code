import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../../auth/auth';
import {Meter} from '../../../../../../models/postgres/meter';
import {MeterShare} from '../../../../../../models/postgres/meter-shares';
import {User} from '../../../../../../models/postgres/user';

export class ShareMeterRoute extends Controller {


  constructor() {
    super({
      routeParams: [
        'id'
      ],
      queryParams: [
        'email'
      ]
    });
  }

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {

    params.email = params.email.toLowerCase();

    return Promise.all([
      User.where<User>({email: params.email}).fetchIgnoringReadAcl({withRelated: [User.relationships.meterShares]}),
      Meter.where<Meter>({id: params.id}).fetchForUser(req.user)
    ])
    .then(results =>{
      const user: User = results[0];
      const meter: Meter = results[1];
      if (user === null){
        return Promise.reject({code: 404, error: 'User not found: ' + params.email});
      } else if (meter === null){
        return Promise.reject({code: 404, error: 'Meter not found: ' + params.id});
      } else {
        let found = false;
        user.loadedMeterShares.forEach(share => {
          if (share.meterId === meter.id){
            found = true;
          }
        });
        if (found) {
          return Promise.reject({code: 409, error: 'User already has access to that meter.'});
        } else {
          return new MeterShare({
            userId: user.id,
            meterId: meter.id
          }).saveIgnoringWriteAcl();
        }
      }
    })
    .then(meterShare => {
      return Promise.resolve({meterShare, message: 'Meter shared with user.'});
    });


  }


}

