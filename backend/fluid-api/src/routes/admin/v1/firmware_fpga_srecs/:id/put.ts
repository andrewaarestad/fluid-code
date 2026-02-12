import {PutByIdRoute} from 'ts-crud';
import {FirmwareFpgaSrec} from '../../../../../models/postgres/firmware-fpga-srec';


export const PutFirmwareFpgaSrecRoute = new PutByIdRoute(FirmwareFpgaSrec, 'id');
