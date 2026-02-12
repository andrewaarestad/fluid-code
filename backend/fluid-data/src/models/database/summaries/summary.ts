
import {PostgresModel} from 'ts-postgres-model';
import {OwnerOnlyScope} from '../../../auth/access-control/scopes/owner-only';


export abstract class Summary extends PostgresModel<Summary> {

  // ==============================
  //  Model Configuration
  // ==============================

  public defaultReadAclScope = new OwnerOnlyScope();
  public defaultWriteAclScope = new OwnerOnlyScope();

  public get columns() {
    return {
      meterId: 'meterId',
      timeWindow_startUnixMs: 'timeWindow_startUnixMs',
      timeWindow_endUnixMs: 'timeWindow_endUnixMs',
      stats_flowCount: 'stats_flowCount',
      stats_accumCount: 'stats_accumCount',
      accumulatorStart: 'accumulatorStart',
      accumulatorEnd: 'accumulatorEnd',
      totalFlowGallons: 'totalFlowGallons',
      lastProcessedDataTimestampUnixMs: 'lastProcessedDataTimestampUnixMs'
    };
  }

  public get readOnlyColumns() {
    return [];
  }

  // ==============================
  //  Constructor
  // ==============================

  constructor(attrs: any, options?: any) {
    super(attrs, options);
  }


  // ==============================
  //  Column getter/setters
  // ==============================

  get meterId(): number { return this.get(this.columns.meterId); }
  set meterId(value: number){ this.set(this.columns.meterId, value); }

  get timeWindow_startUnixMs(): number { return this.get(this.columns.timeWindow_startUnixMs); }
  set timeWindow_startUnixMs(value: number){ this.set(this.columns.timeWindow_startUnixMs, value); }

  get timeWindow_endUnixMs(): number { return this.get(this.columns.timeWindow_endUnixMs); }
  set timeWindow_endUnixMs(value: number){ this.set(this.columns.timeWindow_endUnixMs, value); }

  get stats_flowCount(): number { return this.get(this.columns.stats_flowCount); }
  set stats_flowCount(value: number){ this.set(this.columns.stats_flowCount, value); }

  get stats_accumCount(): number { return this.get(this.columns.stats_accumCount); }
  set stats_accumCount(value: number){ this.set(this.columns.stats_accumCount, value); }

  get accumulatorStart(): number { return this.get(this.columns.accumulatorStart); }
  set accumulatorStart(value: number){ this.set(this.columns.accumulatorStart, value); }

  get accumulatorEnd(): number { return this.get(this.columns.accumulatorEnd); }
  set accumulatorEnd(value: number){ this.set(this.columns.accumulatorEnd, value); }

  get totalFlowGallons(): number { return this.get(this.columns.totalFlowGallons); }
  set totalFlowGallons(value: number){ this.set(this.columns.totalFlowGallons, value); }

  get lastProcessedDataTimestampUnixMs(): number { return this.get(this.columns.lastProcessedDataTimestampUnixMs); }
  set lastProcessedDataTimestampUnixMs(value: number){ this.set(this.columns.lastProcessedDataTimestampUnixMs, value); }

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
