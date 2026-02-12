import {QueryRoute} from 'ts-crud';
import {Meter} from '../../../../models/postgres/meter';

export const QueryMetersRoute = new QueryRoute(Meter);
