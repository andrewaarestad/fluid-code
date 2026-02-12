import {PutByIdRoute} from 'ts-crud';
import {Alert} from '../../../../../models/postgres/alert';

export const PutAlertRoute = new PutByIdRoute(Alert, 'id');
