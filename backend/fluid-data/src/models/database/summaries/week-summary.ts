
import {Collection} from 'bookshelf';
import {ISplitDataUpload} from '../../../algorithms/meter-data';
import {DaySummary} from './day-summary';
import {Summary} from './summary';
import {YearSummary} from './year-summary';


export class WeekSummary extends Summary {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'week_summaries';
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
    return this.hasMany(DaySummary, new DaySummary().columns.weekSummaryId);
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedYearSummary(): YearSummary {
    return this.related(WeekSummary.relationships.year) as YearSummary;
  }

  get loadedDaySummaries(): Collection<DaySummary> {
    return this.related(WeekSummary.relationships.days) as Collection<DaySummary>;
  }

  // ==============================
  //  Column getter/setters
  // ==============================

  get yearSummaryId(): number { return this.get(this.columns.yearSummaryId); }
  set yearSummaryId(value: number){ this.set(this.columns.yearSummaryId, value); }

  // ==============================
  //  Business Logic
  // ==============================

  public static createOrUpdateForData(data: ISplitDataUpload, meterId: number, yearId: number): Promise<WeekSummary> {

    // console.log('createOrUpdateForData[WeekSummary] with ' + data.data.length + ' objects.');

    return WeekSummary.where<WeekSummary>({
      meterId,
      timeWindow_startUnixMs: data.startOfTimeInterval.toDate().getTime()
    }).fetchIgnoringReadAcl()
    .then(summary => {

      // let newSummary = false;

      if (!summary){
        // newSummary = true;
        summary = new WeekSummary({
          meterId,
          yearSummaryId: yearId,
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
      //   console.log('created [Week][' + meterId + '] with ' + data.data.length + ' records.');
      // } else {
      //   console.log('updated [Week ' + summary.id + '][' + meterId + '] with ' + data.data.length + ' records.');
      // }

      return summary.saveIgnoringWriteAcl();

    }) as Promise<WeekSummary>;

  }


}
