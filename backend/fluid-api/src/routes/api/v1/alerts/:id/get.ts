import {GetRoute} from 'ts-crud';
import {Alert} from '../../../../../models/postgres/alert';

export const GetAlertRoute = new GetRoute(Alert, 'id');
