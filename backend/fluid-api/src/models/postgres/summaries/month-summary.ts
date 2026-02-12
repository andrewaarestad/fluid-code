
import {Collection} from 'bookshelf';
import {DaySummary} from './day-summary';
import {Summary} from './summary';
import {YearSummary} from './year-summary';


export class MonthSummary extends Summary {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'month_summaries';
  }

  public get columns() {
    return Object.assign(super.columns,  {
      yearSummaryId: 'yearSummaryId'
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
      year: 'year',
      days: 'days'
    };
  }

  public year(): YearSummary {
    return this.belongsTo(YearSummary, this.columns.yearSummaryId);
  }

  public days(): Collection<DaySummary> {
    return this.hasMany(DaySummary, new DaySummary().columns.monthSummaryId);
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedYearSummary(): YearSummary {
    return this.related(MonthSummary.relationships.year) as YearSummary;
  }

  get loadedDaySummaries(): Collection<DaySummary> {
    return this.related(MonthSummary.relationships.days) as Collection<DaySummary>;
  }

  // ==============================
  //  Column getter/setters
  // ==============================

  get yearSummaryId(): number { return this.get(this.columns.yearSummaryId); }
  set yearSummaryId(value: number){ this.set(this.columns.yearSummaryId, value); }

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
