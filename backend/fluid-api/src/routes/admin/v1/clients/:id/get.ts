import {GetRoute} from 'ts-crud';
import {Client} from '../../../../../models/postgres/client';

export const GetClientRoute = new GetRoute(Client, 'id');
