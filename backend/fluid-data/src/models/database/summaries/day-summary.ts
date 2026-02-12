
import {Collection} from 'bookshelf';
import * as moment from 'moment';
import {ISplitDataUpload} from '../../../algorithms/meter-data';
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


  public static createOrUpdateForData(data: ISplitDataUpload, meterId: number, monthId: number): Promise<DaySummary> {

    // console.log('createOrUpdateForData[DaySummary] with ' + data.data.length + ' objects.');

    return (DaySummary.where<DaySummary>({
      meterId,
      timeWindow_startUnixMs: data.startOfTimeInterval.toDate().getTime()
    }).fetchIgnoringReadAcl()  as Promise<DaySummary>)
    .then(summary => {

      // let newSummary = false;

      if (!summary){
        // newSummary = true;
        summary = new DaySummary({
          meterId,
          monthSummaryId: monthId,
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
      //   console.log('created [Day][' + meterId + '] with ' + data.data.length + ' records.');
      // } else {
      //   console.log('updated [Day ' + summary.id + '][' + meterId + '] with ' + data.data.length + ' records.');
      // }

      return summary.saveIgnoringWriteAcl();

    })
    .then(daySummary => {
      // Attempt to fill the weekSummaryId if it hasn't been filled yet
      if (daySummary.weekSummaryId){
        return Promise.resolve(daySummary);
      } else {
        const start = (typeof daySummary.timeWindow_startUnixMs === 'string') ? parseInt(daySummary.timeWindow_startUnixMs) : daySummary.timeWindow_startUnixMs;
        return WeekSummary.where<WeekSummary>({timeWindow_startUnixMs: moment(start).startOf('week').toDate().getTime()}).fetchIgnoringReadAcl()
        .then(weekSummary => {
          if (weekSummary){
            daySummary.weekSummaryId = weekSummary.id;
            return daySummary.saveIgnoringWriteAcl();
          } else {
            return Promise.resolve(daySummary);
          }
        });
      }
    }) as Promise<DaySummary>;

  }

}
