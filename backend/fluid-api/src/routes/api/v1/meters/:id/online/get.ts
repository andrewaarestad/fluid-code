import e = require('express');
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../../auth/auth';
import {ParticleInterface} from '../../../../../../interfaces/particle';
import {Meter} from '../../../../../../models/postgres/meter';

export class MeterOnlineRoute extends Controller {

  constructor(){
    super({
      routeParams: [
        'id'
      ]
    });
  }

  protected handleRequest(params: any, req: IAuthRequest, res: e.Response) {
    return Meter.where<Meter>({id: params.id}).fetchForUser(req.user)
    .then(meter => {
      return meter ? Promise.resolve(meter) : Promise.reject({code: 404, error: 'Meter not found: ' + params.id});
    })
    .then(meter => {
      return ParticleInterface.getDeviceInfo(meter.particleId);
    })
    .then(deviceInfo => {
      return Promise.resolve(deviceInfo);
    });
  }


}
