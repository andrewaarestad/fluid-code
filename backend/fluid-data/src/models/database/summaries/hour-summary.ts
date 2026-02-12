
import {ISplitDataUpload} from '../../../algorithms/meter-data';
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


  public static createOrUpdateForData(data: ISplitDataUpload, meterId: number, dayId: number): Promise<HourSummary> {

    // console.log('createOrUpdateForData[HourSummary] with ' + data.data.length + ' objects.');

    return HourSummary.where<HourSummary>({
      meterId,
      timeWindow_startUnixMs: data.startOfTimeInterval.toDate().getTime()
    }).fetchIgnoringReadAcl()
    .then(summary => {

      // let newSummary = false;
      if (!summary){
        // newSummary = true;
        summary = new HourSummary({
          meterId,
          daySummaryId: dayId,
          timeWindow_startUnixMs: data.startOfTimeInterval.toDate().getTime(),
          timeWindow_endUnixMs: data.startOfTimeInterval.endOf('year').toDate().getTime(),
          stats_flowCount: 0,
          stats_accumCount: 0,
          accumulatorStart: 0,
          accumulatorEnd: 0,
          totalFlowGallons: 0,
          lastProcessedDataTimestampUnixMs: 0
        });
      }

      let flowCount = 0;
      let totalGallons = 0;
      let updatedLastProcessedTimestamp = -1;
      data.data.forEach(record => {
        if (record.startTimeUnixMs > summary.lastProcessedDataTimestampUnixMs) {
          // console.log('Accumulating record');
          flowCount += record.flows.length;
          totalGallons += record.gallons;
          updatedLastProcessedTimestamp = record.startTimeUnixMs;
        } else {
          // console.log('Already processed record, skipping.');
        }
      });

      if (updatedLastProcessedTimestamp !== -1){
        summary.lastProcessedDataTimestampUnixMs = updatedLastProcessedTimestamp;
      }

      summary.stats_flowCount += flowCount;
      summary.stats_accumCount += data.data.length;
      summary.accumulatorEnd = data.data[data.data.length - 1].accumulator;
      summary.totalFlowGallons += totalGallons;

      // if (newSummary){
      //   console.log('created [Hour][' + meterId + '] with ' + data.data.length + ' records.');
      // } else {
      //   console.log('updated [Hour ' + summary.id + '][' + meterId + '] with ' + data.data.length + ' records, gal=' + totalGallons);
      // }

      return summary.saveIgnoringWriteAcl();

    }) as Promise<HourSummary>;
  }


}
