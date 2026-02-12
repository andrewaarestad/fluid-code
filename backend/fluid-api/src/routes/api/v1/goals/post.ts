import {PostRoute} from 'ts-crud';
import {Goal} from '../../../../models/postgres/goal';

export const PostGoalRoute = new PostRoute(Goal);
