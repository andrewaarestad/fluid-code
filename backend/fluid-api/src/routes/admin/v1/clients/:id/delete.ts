import {DeleteRoute} from 'ts-crud';
import {Client} from '../../../../../models/postgres/client';

export const DeleteClientRoute = new DeleteRoute(Client, 'id');
