import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../../auth/auth';
import {Meter} from '../../../../../../models/postgres/meter';
import {MeterShare} from '../../../../../../models/postgres/meter-shares';
import {User} from '../../../../../../models/postgres/user';

export class UnshareMeterRoute extends Controller {


  constructor() {
    super({
      routeParams: [
        'id'
      ],
      queryParams: [
        'userId'
      ]
    });
  }

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {

    let meterShare: MeterShare;

    return Promise.all([
      User.where<User>({id: params.userId}).fetchIgnoringReadAcl({withRelated: [User.relationships.meterShares]}),
      Meter.where<Meter>({id: params.id}).fetchForUser(req.user)
    ])
    .then(results =>{
      const user: User = results[0];
      const meter: Meter = results[1];
      if (user === null){
        return Promise.reject({code: 404, error: new Error('User not found: ' + params.email)});
      } else if (meter === null){
        return Promise.reject({code: 404, error: new Error('Meter not found: ' + params.id)});
      } else {
        let found = false;
        user.loadedMeterShares.forEach(share => {
          if (share.meterId === meter.id){
            found = true;
            meterShare = share;
          }
        });
        if (!found) {
          return Promise.reject({code: 409, error: new Error('User does not have access to that meter.')});
        } else {
          return meter.readAclScope.testAccess(req.user, meter);
        }
      }
    })
    .then(isAuthorized => {
      if (!isAuthorized){
        return Promise.reject({code: 403, error: new Error('You do not have write access.')});
      } else {
        return meterShare.destroyIgnoringWriteAcl();
      }
    })
    .then(() => {
      return Promise.resolve({message: 'Meter unshared.'});
    });

  }


}

