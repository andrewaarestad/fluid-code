import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../../auth/auth';
import {ParticleInterface} from '../../../../../../interfaces/particle';
import {Meter} from '../../../../../../models/postgres/meter';

export class GetMeterIpRoute extends Controller {


  constructor() {
    super({
      routeParams: [
        'id'
      ]
    });
  }

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {

    let meter: Meter;
    return Meter.where<Meter>({id: params.id}).fetchForUser(req.user)
    .then(m => {
      return m !== null ? Promise.resolve(m) : Promise.reject({code: 404, error: 'Meter not found: ' + params.id});
    })
    .then(m => {
      meter = m;
      return ParticleInterface.triggerRefreshIpFunction(meter.particleId);
    })
    .then((response: any) => {

      const ip = (new Uint32Array([response.return_value]))[0];

      //console.log('Converting IP values: ' + response.return_value + ', ' + ip);

      const o1 = parseInt(ip / 16777216 as any);
      const o2 = parseInt((ip - o1 * 16777216) / 65536 as any);
      const o3 = parseInt((ip - o1 * 16777216 - o2 * 65536) / 256 as any);
      const o4 = parseInt((ip - o1 * 16777216 - o2 * 65536 - o3 * 256) as any);

      // const o1 = (ip & 0xFF000000) / 16777216;
      // const o2 = (ip & 0xFF0000) / 65536;
      // const o3 = (ip & 0xFF00) / 256;
      // const o4 = (ip & 0xFF);


      return Promise.resolve({
        ip: o1 + '.' + o2 + '.' + o3 + '.' + o4
      });
    });

  }


}

