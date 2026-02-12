import {GetRoute} from 'ts-crud';
import {Goal} from '../../../../../models/postgres/goal';

export const GetGoalRoute = new GetRoute(Goal, 'id');
