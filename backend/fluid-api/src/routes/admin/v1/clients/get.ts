import {QueryRoute} from 'ts-crud';
import {Client} from '../../../../models/postgres/client';

export const QueryClientsRoute = new QueryRoute(Client);
