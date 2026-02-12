import {PutByIdRoute} from 'ts-crud';
import {Goal} from '../../../../../models/postgres/goal';

export const PutGoalRoute = new PutByIdRoute(Goal, 'id');
