import moment = require('moment');
import StartOf = moment.unitOfTime.StartOf;
import {PostgresModel} from 'ts-postgres-model';
import {AdminOnlyScope} from '../../auth/access-control/scopes/admin-only';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {DaySummary} from './summaries/day-summary';
import {HourSummary} from './summaries/hour-summary';
import {MonthSummary} from './summaries/month-summary';
import {Summary} from './summaries/summary';
import {WeekSummary} from './summaries/week-summary';
import {YearSummary} from './summaries/year-summary';
import {User} from './user';

export interface IGoalProgress {
  percentage: number,
  gallonsUsed: number,
  updatedAt: Date | null
}

interface IGoalFlowData {
  gallonsUsed: number,
  updatedAt: Date|null
}

export class Goal extends PostgresModel<Goal> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'goals';
  }

  public defaultReadAclScope = new OwnerOnlyScope();
  public defaultWriteAclScope = new OwnerOnlyScope();

  public get columns() {
    return {
      userId: 'userId',
      meterId: 'meterId',
      name: 'name',
      timePeriod: 'timePeriod',
      target: 'target'
    };
  }

  public get readOnlyColumns() {
    return [];
  }

  public static get timePeriods() {
    return {
      hour: 'hour',
      day: 'day',
      week: 'week',
      month: 'month',
      year: 'year'
    };
  }

  // ==============================
  //  Constructor
  // ==============================

  constructor(attrs: any, options?: any) {
    super(attrs, options);
  }


  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      user: 'user'
    };
  }

  public user(): User {
    return this.belongsTo(User, 'userId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================


  // ==============================
  //  Column getter/setters
  // ==============================

  get userId(): number { return this.get(this.columns.userId); }
  set userId(value: number){ this.set(this.columns.userId, value); }

  get meterId(): number { return this.get(this.columns.meterId); }
  set meterId(value: number){ this.set(this.columns.meterId, value); }

  get name(): string { return this.get(this.columns.name); }
  set name(value: string){ this.set(this.columns.name, value); }

  get timePeriod(): string { return this.get(this.columns.timePeriod); }
  set timePeriod(value: string){ this.set(this.columns.timePeriod, value); }

  get target(): number { return this.get(this.columns.target); }
  set target(value: number){ this.set(this.columns.target, value); }

  get startPeriodName(): StartOf {
    return this.timePeriod as StartOf;
  }
  // ==============================
  //  Business Logic
  // ==============================


  public getCurrentProgress(): Promise<IGoalProgress> {
    return Promise.all([this.fetchLatestAccumulation()])
    .then(results => {
      const goalFlowData: IGoalFlowData = results[0];

      const goalProgress: IGoalProgress = {
        percentage: goalFlowData.gallonsUsed / this.target,
        gallonsUsed: goalFlowData.gallonsUsed,
        updatedAt: goalFlowData.updatedAt
      };

      // console.log('Built progress: ' + JSON.stringify(goalProgress));

      return Promise.resolve(goalProgress);
    });
  }

  private fetchLatestAccumulation(): Promise<IGoalFlowData> {
    // console.log('fetching latest accumulation for goal: ' + JSON.stringify(this));
    return this.summaryQuery().fetchIgnoringReadAcl()
    .then(summary => {
      if (summary) {
        // console.log('Loaded summary: ' + JSON.stringify(summary));
        return Promise.resolve({
          gallonsUsed: summary.totalFlowGallons,
          updatedAt: summary.updatedAt
        });
      } else {
        console.log('Warning, could not find summary for goal: ' + JSON.stringify(this));
        return Promise.resolve({
          gallonsUsed: 0,
          updatedAt: null
        } as IGoalFlowData);
      }
    });
  }

  private summaryType(): typeof Summary {
    if (this.timePeriod === Goal.timePeriods.hour) {
      return HourSummary;
    } else if (this.timePeriod === Goal.timePeriods.day) {
      return DaySummary;
    } else if (this.timePeriod === Goal.timePeriods.week) {
      return WeekSummary;
    } else if (this.timePeriod === Goal.timePeriods.month) {
      return MonthSummary;
    } else {
      return YearSummary;
    }
  }

  private summaryQuery(): Summary {

    // console.log('Querying for summaries with time period: ' + this.startPeriodName + ' with start time: ' + moment().startOf(this.startPeriodName).toDate().getTime());

    return this.summaryType().where({
      meterId: this.meterId,
      timeWindow_startUnixMs: moment().startOf(this.startPeriodName).toDate().getTime()
    });
  }

}
