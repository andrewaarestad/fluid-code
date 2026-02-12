
import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IFirmwareRequest} from '../../../../../auth/auth';
import {FirmwareDownloadLinkService} from '../../../../../services/firmware/firmware-download-link-service';

export class GetFirmwareForMeterRoute extends Controller {


  constructor() {super({
    queryParams: []
  });}

  protected handleRequest(params: any, req: IFirmwareRequest, res: Response): Promise<any> {

    return FirmwareDownloadLinkService.getFirmwareDownloadLinks();

  }
}

