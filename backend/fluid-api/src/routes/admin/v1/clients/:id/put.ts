import {PutByIdRoute} from 'ts-crud';
import {Client} from '../../../../../models/postgres/client';

export const PutClientRoute = new PutByIdRoute(Client, 'id');
