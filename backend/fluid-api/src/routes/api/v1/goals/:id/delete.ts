import {DeleteRoute} from 'ts-crud';
import {Goal} from '../../../../../models/postgres/goal';

export const DeleteGoalRoute = new DeleteRoute(Goal, 'id');
