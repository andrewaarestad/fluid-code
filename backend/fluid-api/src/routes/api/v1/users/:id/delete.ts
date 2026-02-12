import {DeleteRoute} from 'ts-crud';
import {User} from '../../../../../models/postgres/user';

export const DeleteUserRoute = new DeleteRoute(User, 'id');
