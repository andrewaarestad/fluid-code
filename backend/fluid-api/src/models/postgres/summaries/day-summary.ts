
import {Collection} from 'bookshelf';
import {HourSummary} from './hour-summary';
import {MonthSummary} from './month-summary';
import {Summary} from './summary';
import {WeekSummary} from './week-summary';


export class DaySummary extends Summary {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'day_summaries';
  }

  public get columns() {
    return Object.assign(super.columns,  {
      weekSummaryId: 'weekSummaryId',
      monthSummaryId: 'monthSummaryId'
    });
  }

  public get readOnlyColumns() {
    return [];
  }

  // ==============================
  //  Constructor
  // ==============================

  constructor(attrs?: any, options?: any) {
    super(attrs, options);
  }


  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      week: 'week',
      month: 'month',
      hours: 'hours'
    };
  }

  public week(): WeekSummary {
    return this.belongsTo(WeekSummary, this.columns.weekSummaryId);
  }

  public month(): MonthSummary {
    return this.belongsTo(WeekSummary, this.columns.monthSummaryId);
  }

  public hours(): Collection<HourSummary> {
    return this.hasMany(HourSummary, new HourSummary().columns.daySummaryId);
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedWeekSummary(): WeekSummary {
    return this.related(DaySummary.relationships.week) as WeekSummary;
  }

  get loadedMonthSummary(): MonthSummary {
    return this.related(DaySummary.relationships.month) as MonthSummary;
  }

  get loadedHourSummaries(): Collection<HourSummary> {
    return this.related(DaySummary.relationships.hours) as Collection<HourSummary>;
  }

  // ==============================
  //  Column getter/setters
  // ==============================

  get weekSummaryId(): number { return this.get(this.columns.weekSummaryId); }
  set weekSummaryId(value: number){ this.set(this.columns.weekSummaryId, value); }

  get monthSummaryId(): number { return this.get(this.columns.monthSummaryId); }
  set monthSummaryId(value: number){ this.set(this.columns.monthSummaryId, value); }

  // ==============================
  //  Business Logic
  // ==============================


  // public static updateOrCreateNewForUpload(timeSummary: TimeSummary, data: UploadedData){
  //
  //   // Check if this data belongs in the timeSummary provided
  //
  //   if (data.data.startTime < timeSummary.timeWindow_startUnixMs / 1000) {
  //     // Unhandled case!
  //     return Promise.reject({code: 400, error: "Data submitted that was older than data we already have."});
  //   } else if (data.data.startTime > )
  //
  //
  // }


}
