import {PutByIdRoute} from 'ts-crud';
import {Meter} from '../../../../../models/postgres/meter';

export const PutMeterRoute = new PutByIdRoute(Meter, 'id');
