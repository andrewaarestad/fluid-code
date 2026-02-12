import {Collection} from 'bookshelf';
import {Response} from 'express';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../auth/auth';
import {DaySummary} from '../../../../../models/postgres/summaries/day-summary';
import {HourSummary} from '../../../../../models/postgres/summaries/hour-summary';
import {MonthSummary} from '../../../../../models/postgres/summaries/month-summary';
import {Summary} from '../../../../../models/postgres/summaries/summary';
import {WeekSummary} from '../../../../../models/postgres/summaries/week-summary';
import {YearSummary} from '../../../../../models/postgres/summaries/year-summary';

export class QuerySummaryDataRoute extends Controller {

  constructor() {super({
    queryParams: [
      'meterId',
      'type'
    ]
  });}
  protected handleRequest(params: any, req: Request & IAuthRequest, res: Response): Promise<any> {

    const summaryType = getSummaryQueryForType(params.type);

    if (summaryType === null){
      return Promise.reject({code: 400, error: 'Unrecognized type: ' + params.type});
    } else {
      return summaryType.query(qb => {
        qb.where('meterId', params.meterId);
        if (req.query.start){
          qb.where('timeWindow_startUnixMs', '>=', req.query.start);
        }
        if (req.query.end){
          qb.where('timeWindow_startUnixMs', '<=', req.query.end);
        }
        qb.orderBy('timeWindow_startUnixMs', 'ASC');
      }).fetchAllIgnoringReadAcl()
      .then(results => {
        if (req.query.format === 'timeseries'){
          return Promise.resolve(convertToTimeSeries(results));
        } else {
          return Promise.resolve(results);
        }
      });
    }

  }
}


const getSummaryQueryForType = (type: string): Summary | null => {
  if (type === 'year'){
    return new YearSummary();
  } else if (type === 'month') {
    return new MonthSummary();
  } else if (type === 'week') {
    return new WeekSummary();
  } else if (type === 'day') {
    return new DaySummary();
  } else {
    return new HourSummary();
  }
};

const convertToTimeSeries = (data: Collection<Summary>) => {

  const points: any = [];

  data.forEach(item => {
    points.push([
      parseInt(item.timeWindow_startUnixMs.toString()),
      item.totalFlowGallons.toString()
    ]);
  });

  return points;

};
