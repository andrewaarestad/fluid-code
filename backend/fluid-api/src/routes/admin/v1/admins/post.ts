import {PostRoute} from 'ts-crud';
import {Admin} from '../../../../models/postgres/admin';

export const PostAdminRoute = new PostRoute(Admin);
