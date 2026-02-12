import {GetRoute} from 'ts-crud';
import {Admin} from '../../../../../models/postgres/admin';

export const GetAdminRoute = new GetRoute(Admin, 'id');
