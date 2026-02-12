
import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IUserRequest} from '../../../../../auth/IUserRequest';
import {P1Firmware} from '../../../../../interfaces/p1-firmware';
import {Meter} from '../../../../../models/database/meter';
import {UpdateSummariesFromRawDataTask} from '../../../../../tasks/update-summaries-from-raw-data-task';


export class UploadRoute extends Controller {

  constructor() {super({
    queryParams: [
      'particleId'
    ]
  });}

  protected handleRequest(params: any, req: IUserRequest, res: Response): Promise<any> {

    let meter: Meter;
    const data = P1Firmware.parseUploadedData(req.body, params.particleId);

    if (data === null){
      return Promise.reject({code: 400, error: 'Unrecognized data format: ' + JSON.stringify(req.body)});
    } else {
      return Meter.where<Meter>({particleId: params.particleId}).fetchIgnoringReadAcl()
      .then(m => {
        meter = m;
        if (meter === null){
          meter = new Meter({});
          meter.particleId = params.particleId;
        }

        meter.lastSeenOnline = new Date();
        return Promise.all([
          meter.saveIgnoringWriteAcl(),
          // AmazonDynamo.uploadDataSet(data)
          new UpdateSummariesFromRawDataTask({
            meterId: meter.id,
            particleId: params.particleId,
            uploadedData: req.body
          }, meter, data).submit()
        ]);

      })
      // .then(() => {
      //   return Alert.where<Alert>({meterId: meter.id}).fetchAllIgnoringReadAcl();
      // })
      // .then(alerts => {
      //   if (alerts.length > 0){
      //     return new UpdateSummariesFromRawDataTask({
      //       meterId: meter.id
      //     }).submit();
      //   } else {
      //     return Promise.resolve();
      //   }
      // })
      .then(() => {
        return Promise.resolve({message: 'Upload received.'});
      });
    }
  }
}
