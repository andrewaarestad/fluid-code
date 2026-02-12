import e = require('express');
import {Controller} from 'ts-express-controller';
import {IFirmwareRequest} from '../../../../auth/auth';
import {Event} from '../../../../models/database/event';
import {Meter} from '../../../../models/database/meter';

export class UploadEventController extends Controller {

  constructor(){
    super({
      queryParams: [
        'type',
        'particleId'
      ]
    });
  }

  protected handleRequest(params: any, req: IFirmwareRequest, res: e.Response) {

    return Meter.where<Meter>({particleId: params.particleId}).fetchIgnoringReadAcl()
    .then(meter => {
      return meter ? Promise.resolve(meter) : Promise.reject({code: 400, error: 'Unrecognized meter.'});
    })
    .then(meter => {
      return new Event({
        type: params.type,
        meterId: meter.id,
        payload: req.body,
        summary: req.query.summary
      }).saveIgnoringWriteAcl();
    })
    .then(event => {
      return Promise.resolve({
        message: 'Event received.'
      });
    });


  }

}
