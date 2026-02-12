import {DeleteRoute} from 'ts-crud';
import {Alert} from '../../../../../models/postgres/alert';

export const DeleteAlertRoute = new DeleteRoute(Alert, 'id');
