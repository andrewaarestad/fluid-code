import {PutByIdRoute} from 'ts-crud';
import {User} from '../../../../../models/postgres/user';

export const PutUserRoute = new PutByIdRoute(User, 'id');
