import {ParsedAsJson} from 'body-parser';
import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../../auth/auth';
import {Meter} from '../../../../../../models/postgres/meter';

export class UnclaimMeterRoute extends Controller {

  constructor() {
    super({
      routeParams: [
        'id'
      ]
    });
  }

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {

    return Meter.where<Meter>({id: params.id}).fetchForUser(req.user)
    .then(meter => {
      return meter ? Promise.resolve(meter) :  Promise.reject({code: 404, error: 'Meter not found: ' + params.id});
    })
    .then(meter => {
      meter.companyId = null;
      // Ignore write ACL on save since we're removing the company ID that would be checked.
      return meter.saveIgnoringWriteAcl();
    })
    .then(() => {
      return Promise.resolve({
        message: 'Meter unclaimed.'
      });
    });

  }
}
