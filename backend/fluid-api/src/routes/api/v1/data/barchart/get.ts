import {Collection} from 'bookshelf';
import e = require('express');
import moment = require('moment');
import {unitOfTime} from 'moment';
import {Controller} from 'ts-express-controller';
import {IAuthRequest} from '../../../../../auth/auth';
import {DaySummary} from '../../../../../models/postgres/summaries/day-summary';
import {HourSummary} from '../../../../../models/postgres/summaries/hour-summary';
import {MonthSummary} from '../../../../../models/postgres/summaries/month-summary';
import {Summary} from '../../../../../models/postgres/summaries/summary';
import {WeekSummary} from '../../../../../models/postgres/summaries/week-summary';
import {YearSummary} from '../../../../../models/postgres/summaries/year-summary';

enum DataResponseFormat {
  Timeseries = 'timeseries',
  CSV = 'csv'
}

export class BarChartDataRoute extends Controller {

  constructor() {super({
    queryParams: [
      'start',
      'meterId',
      'resolution'
    ]
  });}
  protected handleRequest(params: any, req: Request & IAuthRequest, res: e.Response): Promise<any> {

    const start = parseInt(params.start);
    const end = req.query.end ? parseInt(req.query.end) : new Date().getTime();
    const resolution = params.resolution;
    const zerofill = req.query.zerofill !== '0';

    let format: DataResponseFormat = req.query.format;
    if (format && format !== DataResponseFormat.Timeseries && format !== DataResponseFormat.CSV){
      return Promise.reject({code: 400, error: 'format must be timeseries or csv'});
    } else if (!format) {

      // OrderedPairs is default response format

      format = DataResponseFormat.Timeseries;
    }

    if (start > end){
      return Promise.reject({code: 400, error: 'start must be before end'});
    }

    const summaryType = getSummaryQueryForType(resolution);
    if (summaryType === null){
      return Promise.reject({code: 400, error: 'Unrecognized resolution: ' + params.resolution});
    } else {

      return summaryType.query(qb => {
        qb.where('meterId', params.meterId);
        qb.where('timeWindow_startUnixMs', '>=', start);
        qb.where('timeWindow_startUnixMs', '<=', end);
        qb.orderBy('timeWindow_startUnixMs', 'ASC');
      }).fetchAllIgnoringReadAcl()
      .then(results => {

        // TODO: Refactor to separate zero filling from conversion of Collection<Summary> to tuple array
        return Promise.resolve(zeroFillTimeSeries(start, end, resolution, results));
      })
      .then(orderedPairs => {

        if (format === DataResponseFormat.Timeseries) {
          return Promise.resolve(orderedPairs);
        } else {
          return Promise.resolve(convertTupleArrayToCSV(orderedPairs)) as Promise<any>;
        }

      });
    }

  }
}


const convertTupleArrayToCSV = (tuples: Array<Array<number>>): Promise<Array<string>> => {

  const csvLines: Array<string> = [];

  tuples.forEach(tuple => {
    let line = '';
    tuple.forEach((element, index) => {
      line += '' + element;
      if (index !== tuple.length - 1) {
        line += ',';
      }
    });
    csvLines.push(line);
  });

  return Promise.resolve(csvLines);

};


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


const getOutputTimestampsQuery = (start: number, end: number, resolution: unitOfTime.DurationConstructor) => {

  let timestamps: Array<number> = [];
  let currentTime = moment(start).startOf(resolution);
  let endTime = moment(end);

  while (currentTime.toDate().getTime() <= endTime.toDate().getTime()){
    timestamps.push(currentTime.toDate().getTime());
    currentTime = currentTime.add(1, resolution);
  }

  return timestamps;

};

const zeroFillTimeSeries = (start: number, end: number, resolution: unitOfTime.DurationConstructor, data: Collection<Summary>) => {

  const outputData: Array<Array<number>> = [];


  const timestamps = getOutputTimestampsQuery(start, end, resolution);


  // const minDesiredPoints = this.getDefaultTimeUnitsToDisplay(resolution);
  // const startDate = this.getHistoricStartTime(resolution);

  let inputDataIdx = 0;
  // let currentPointDate = moment(new Date(start));


  // console.log('Filling ' + timestamps.length + ' summary data points for start date: ' + new Date(start) + ', end date: ' + new Date(end) + ' for resolution: ' + resolution);

  timestamps.forEach((timestamp, outputDataIdx) => {

    if (inputDataIdx < data.length){
      let thisTime = data.at(inputDataIdx).timeWindow_startUnixMs;
      if (typeof thisTime === 'string') {
        thisTime = parseInt(thisTime);
      }
      if (thisTime === timestamp){
        // console.log(' - ' + new Date(thisTime) + ' - Matched exact time stamp from real data: ' + data.at(inputDataIdx).totalFlowGallons);
        outputData.push([thisTime, data.at(inputDataIdx).totalFlowGallons]);
        inputDataIdx += 1;
      } else if (data.at(inputDataIdx).timeWindow_startUnixMs < timestamp) {
        // console.log(' - ' + new Date(thisTime) + ' - Next real data was less than current time index, lets use it: ' + data.at(inputDataIdx).totalFlowGallons);
        outputData.push([thisTime, data.at(inputDataIdx).totalFlowGallons]);
        inputDataIdx += 1;
      } else {

        // console.log(' - ' + new Date(timestamp) + ' - Zero filling, next input time was ' + moment(thisTime).toDate() + ' (' + thisTime + ')');
        outputData.push([timestamp, 0]);
      }
    } else {

      // console.log(' - ' + new Date(timestamp) + ' - Zero filling, we ran out of input data.');
      outputData.push([timestamp, 0]);
    }


    // currentPointDate = currentPointDate.add(1, resolution);


  });


  // for (let outputDataIdx = 0; outputDataIdx < numDataPoints; outputDataIdx++) {
  //
  //   // console.log(' loop: ' + inputDataIdx + ', ' + currentPointDate + ', ' + JSON.stringify(data[inputDataIdx]));
  //   // console.log("Filling time slot: " + currentPointDate.toDate() + " = " + currentPointDate);
  //
  //
  //
  // }


  return outputData;

};

