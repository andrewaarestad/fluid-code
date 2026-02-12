import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../auth/auth';
import {Meter} from '../../../../../models/postgres/meter';

export class GetMeterRoute extends Controller {


  constructor() {
    super({
      routeParams: [
        'id'
      ]
    });
  }

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {
    return Meter.fetchMeterJsonWithDefaultQueries(req, params.id)
    .then(meterFetch => {
      return Promise.resolve(meterFetch);
    });
  }
}
