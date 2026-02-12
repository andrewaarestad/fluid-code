import {PutByIdRoute} from 'ts-crud';
import {FirmwareFpgaImage} from '../../../../../models/postgres/firmware-fpga-image';


export const PutFirmwareFpgaImageRoute = new PutByIdRoute(FirmwareFpgaImage, 'id');
