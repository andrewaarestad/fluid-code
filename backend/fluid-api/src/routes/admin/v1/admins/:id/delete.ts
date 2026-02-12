import {DeleteRoute} from 'ts-crud';
import {Admin} from '../../../../../models/postgres/admin';

export const DeleteAdminRoute = new DeleteRoute(Admin, 'id');
