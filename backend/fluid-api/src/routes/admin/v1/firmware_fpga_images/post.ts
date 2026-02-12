import {PostRoute} from 'ts-crud';
import {FirmwareFpgaImage} from '../../../../models/postgres/firmware-fpga-image';

export const PostFirmwareFpgaImageRoute = new PostRoute(FirmwareFpgaImage);
