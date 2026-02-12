
import {DaySummary} from './day-summary';
import {Summary} from './summary';


export class HourSummary extends Summary {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'hour_summaries';
  }

  public get columns() {
    return Object.assign(super.columns,  {
      daySummaryId: 'daySummaryId'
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
      day: 'day'
    };
  }

  public day(): DaySummary {
    return this.belongsTo(DaySummary, this.columns.daySummaryId);
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedDaySummary(): DaySummary {
    return this.related(HourSummary.relationships.day) as DaySummary;
  }


  // ==============================
  //  Column getter/setters
  // ==============================

  get daySummaryId(): number { return this.get(this.columns.daySummaryId); }
  set daySummaryId(value: number){ this.set(this.columns.daySummaryId, value); }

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
