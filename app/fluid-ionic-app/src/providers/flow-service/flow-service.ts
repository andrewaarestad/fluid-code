import { Injectable } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/map';
import * as moment from 'moment';
// import * as _ from 'lodash';

import { SettingsService } from '../settings-service/settings-service';
import { AuthService } from '../auth-service/auth-service';
import {TimeSummaryResolution} from "../../models/server/time-summary";
import {Moment} from "moment";
import {UtilityService} from "../utility-service/utility-service";
import {HttpClient} from "@angular/common/http";
// import {HistoricPage} from "../../pages/historic/historic";

export interface IHistoricalData {
  values: Array<string | number>,
  labels: Array<string>
}

export interface IHistoricalDataPoint {

}

@Injectable()
export class FlowService {
  constructor(private http: HttpClient, private settingsService: SettingsService,
  private authService: AuthService) {}
  
  public static yAxisNameForResolution(resolution: TimeSummaryResolution){
    let name = 'Total gallons per ';
    if (resolution === TimeSummaryResolution.Hour) {
      name += 'hour';
    } else if (resolution === TimeSummaryResolution.Day) {
      name += 'day';
    } else if (resolution === TimeSummaryResolution.Week) {
      name += 'week';
    } else if (resolution === TimeSummaryResolution.Month) {
      name += 'month';
    } else {
      name += 'bar'
    }
    return name;
  }

  getMeterHistoricalData(meterId: number, resolution: TimeSummaryResolution): Promise<IHistoricalData> {
  
    if (!resolution || (!meterId && meterId !== 0)) {
      return Promise.reject('Invalid input to get historical data for meter: ' + meterId + ', resoultion: ' + resolution);
    }
    
    const start = this.getHistoricStartTime(resolution);
    const end = moment().add(1, resolution).startOf(resolution).valueOf();
  
    const query = {
      meterId: meterId,
      start: start,
      end: end,
      dataType: resolution,
      maxPoints: 50,
      dataFormat: 'barchart',
      sortedBy: 'ascending'
    };
    
    let link = this.settingsService.getAPIEndpoint() + FlowService.getDataPath(query);
    let options = this.authService.getAPIHeaders(true);

    return new Promise((resolve, reject) => {
      
      console.log('Getting barchart data from url: ' + link);

      this.http.get(link, options)
      .subscribe(data => {
  
        let response = UtilityService.convertAPIResponse(data);
        
        
  
        if (!response.success || response.error) {
          console.log('Error retrieving historic data');
    
          reject(response.error);
          
        } else {
  
          let formattedFlowData = this.formatSummaryData(
            response.data,
            resolution,
            FlowService.yAxisNameForResolution(resolution)
          );
          
          console.log('Built formatted flow data: ' + JSON.stringify(formattedFlowData));
          
          resolve(formattedFlowData);
    
        }
        
      }, error => {
        reject(error);
      });
    });
  }

  // getRawDataQuery(meterID, start, end, maxPoints) {
  //   return {
  //     meterId: meterID,
  //     start: start,
  //     end: end,
  //     maxPoints: maxPoints,
  //     dataType: 'flow',
  //     dataFormat: 'raw',
  //     sortedBy: 'descending'
  //   };
  // }

  static getDataPath(query: any) {
    let path = "data/" + query.dataFormat;
    path += "?meterId=" + query.meterId;
    path += "&resolution=" + query.dataType;
    path += "&start=" + query.start;
    path += "&format=" + (query.format || "timeseries");
    path += "&sortedBy=" + (query.sortedBy || "descending");

    if (query.maxPoints){
        path += "&pageSize=" + query.maxPoints;
    }

    if (query.end){
        path += "&end=" + query.end;
    }

    return path;
  }
  
  
  formatSummaryData(data: any, resolution: TimeSummaryResolution, yAxisName: string): IHistoricalData {
    let valueHolder: Array<number | string> = [];
    let labelHolder: Array<string> = [];
    
    data.forEach((item: any) => {
      valueHolder.push(item[1]);
      labelHolder.push(this.getFormattedTimestamp(moment(parseInt(item[0])).startOf(resolution), resolution));
      
      // console.log('Timestamp: ' + new Date(parseInt(item[0])));
    });
  
    // c3 needs the axis name as the first value of the array
    valueHolder.unshift(yAxisName);
    // averageHolder.unshift('Average');
  
    const struct = {
      values: valueHolder,
      labels: labelHolder//,
      // average: averageHolder,
      // metaData: metaHolder
    };
    
    // console.log('Returning struct: ' + JSON.stringify(struct));
  
    return struct;
  }


  formatSummaryDataOld(data: any, resolution: TimeSummaryResolution, yAxisName: string): IHistoricalData {
    let valueHolder: Array<number | string> = [];
    let labelHolder: Array<string> = [];
    // let averageHolder: any[] = [];
    // let metaHolder: any = this.getNewFlowMetaDataObj();

  
    const minDesiredPoints = this.getDefaultTimeUnitsToDisplay(resolution);
    const startDate = this.getHistoricStartTime(resolution);
    
    let inputDataIdx = 0;
    let currentPointDate = startDate.utc();
    
    
    console.log('Filling ' + minDesiredPoints + ' summary data points for start date: ' + startDate + ' => utc = ' + currentPointDate + ' for resolution: ' + resolution);
    
    for (let outputDataIdx = 0; outputDataIdx < minDesiredPoints; outputDataIdx++) {
      
      // console.log(' loop: ' + inputDataIdx + ', ' + currentPointDate + ', ' + JSON.stringify(data[inputDataIdx]));
      // console.log("Filling time slot: " + currentPointDate.toDate() + " = " + currentPointDate);
      
      if (inputDataIdx < data.length){
        if (data[inputDataIdx][0] === currentPointDate.toDate().getTime()){
          console.log(' - ' + new Date(data[inputDataIdx][0]) + ' - Found real data from server: ' + data[inputDataIdx][1]);
          valueHolder.push(data[inputDataIdx][1]);
          labelHolder.push(this.getFormattedTimestamp(moment(parseInt(data[inputDataIdx][0])), resolution));
    
          inputDataIdx += 1;
        } else {
    
          console.log(' - ' + currentPointDate.toDate() + " - Zero filling, next input time was " + moment(data[inputDataIdx][0]).toDate() + " (" + data[inputDataIdx][0] + ")");
          valueHolder.push(0);
          labelHolder.push(this.getFormattedTimestamp(moment(currentPointDate.toDate().getTime()), resolution));
        }
      } else {
  
        console.log(' - ' + currentPointDate.toDate() + " - Zero filling, we ran out of input data.");
        valueHolder.push(0);
        labelHolder.push(this.getFormattedTimestamp(moment(currentPointDate.toDate().getTime()), resolution));
      }

      
      currentPointDate = currentPointDate.add(1, resolution);
      
      
    }
    
    console.log('Built data array');
  
  
    // metaHolder.mean = Number(_.mean(valueHolder).toFixed(0));
    // metaHolder.max = _.max(valueHolder);
    // metaHolder.min = _.min(valueHolder);
    // metaHolder.sum = _.sum(valueHolder);

    // console.log('Calculated stats');
    
    // Need array consisting entirely of the average value for c3
    // averageHolder = _.fill(Array(valueHolder.length), metaHolder.mean);
    
    // console.log('Calculated averages');

    // c3 needs the axis name as the first value of the array
    valueHolder.unshift(yAxisName);
    // averageHolder.unshift('Average');
    
    // console.log('Returning struct');

    return {
      values: valueHolder,
      labels: labelHolder//,
      // average: averageHolder,
      // metaData: metaHolder
    };
  }

  getFormattedTimestamp(timestamp: Moment, resolution: TimeSummaryResolution): string {
    switch(resolution) {
      case TimeSummaryResolution.Hour:
        return timestamp.format('h a');
      case TimeSummaryResolution.Day:
        return timestamp.utc().format('ddd');
      case TimeSummaryResolution.Week:
        return timestamp.utc().format('MMM D');
      case TimeSummaryResolution.Month:
        return timestamp.utc().format('MMM \'YY');
      default:
        return "-";
    }
  }

  getHistoricStartTime(resolution: TimeSummaryResolution): Moment {
    const amount: number = this.getDefaultTimeUnitsToDisplay(resolution) - 1;
    return moment().utc().subtract(amount, resolution).startOf(resolution);
  }
  
  getDefaultTimeUnitsToDisplay(resolution: TimeSummaryResolution): number {
    switch(resolution) {
      case TimeSummaryResolution.Hour:
        return 10;
      case TimeSummaryResolution.Day:
        return 7;
      case TimeSummaryResolution.Week:
        return 8;
      case TimeSummaryResolution.Month:
        return 8;
      default:
        return 10;
    }
  }

  getNewFlowMetaDataObj() {
    return {
      mean: 0,
      max: 0,
      min: 0,
      sum: 0
    };
  }
}
