import {Response} from 'express';
import {CreateObjectFromJson} from 'ts-crud';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../auth/auth';
import {Meter} from '../../../../../models/postgres/meter';

export class ClaimMeterRoute extends Controller {


  constructor() {
    super({
      bodyParams: [
        'particleId',
        'companyId'
      ]
    });
  }

  protected handleRequest(params: any, req: IAuthRequest, res: Response): Promise<any> {

    return Meter.where<Meter>({particleId: params.particleId}).fetchIgnoringReadAcl()
    .then(meter => {

      if (meter === null){
        return new CreateObjectFromJson(Meter, req.body, req).run();
      } else {

        // Note: We just allow them to claim the meter without any security checks.  This should probably be improved.
        return meter.updateWithParams(req.body, req.user);

      }
    });


  }


}

