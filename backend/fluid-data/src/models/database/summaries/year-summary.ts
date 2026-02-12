
import {Collection} from 'bookshelf';
import {ISplitDataUpload} from '../../../algorithms/meter-data';
import {MonthSummary} from './month-summary';
import {Summary} from './summary';
import {WeekSummary} from './week-summary';


export class YearSummary extends Summary {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'year_summaries';
  }

  public get columns() {
    return super.columns;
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
      weeks: 'weeks',
      months: 'months'
    };
  }

  public weeks(): Collection<WeekSummary> {
    return this.hasMany(WeekSummary, new WeekSummary().columns.yearSummaryId);
  }

  public months(): Collection<MonthSummary> {
    return this.hasMany(MonthSummary, new MonthSummary().columns.yearSummaryId);
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedWeeks(): Collection<WeekSummary> {
    return this.related(YearSummary.relationships.weeks) as Collection<WeekSummary>;
  }

  get loadedMonths(): Collection<MonthSummary> {
    return this.related(YearSummary.relationships.months) as Collection<MonthSummary>;
  }

  // ==============================
  //  Column getter/setters
  // ==============================


  public static createOrUpdateForData(data: ISplitDataUpload, meterId: number): Promise<YearSummary> {

    // console.log('createOrUpdateForData[YearSummary] with ' + data.data.length + ' objects.');

    // console.log('Searching for year summary with start time: ' + data.startOfTimeInterval.toDate().getTime());

    return YearSummary.where<YearSummary>({
      meterId,
      timeWindow_startUnixMs: data.startOfTimeInterval.toDate().getTime()
    }).fetchIgnoringReadAcl()
    .then(summary => {

      // let newSummary = false;
      if (!summary){
        // newSummary = true;
        // console.log('Creating new year summary...');
        summary = new YearSummary({
          meterId,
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

      // console.log('Ready to update year summary from ' + data.data.length + ' records.');

      let flowCount = 0;
      let totalGallons = 0;
      let updatedLastProcessedTimestamp = -1;
      data.data.forEach(record => {
        if (record.startTimeUnixMs > summary.lastProcessedDataTimestampUnixMs) {
          // console.log('Accumulating record with ' + record.flows.length + ' flows, ' + record.gallons + ' gal');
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

      // console.log('Saving summary: ' + JSON.stringify(summary));
      // if (newSummary){
      //   console.log('created [Year][' + meterId + '] with ' + data.data.length + ' records.');
      // } else {
      //   console.log('updated [Year ' + summary.id + '][' + meterId + '] with ' + data.data.length + ' records.');
      // }

      return summary.saveIgnoringWriteAcl();

    }) as Promise<YearSummary>;
  }


}
