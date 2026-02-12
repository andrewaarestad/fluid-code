
import {Collection} from 'bookshelf';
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


}
