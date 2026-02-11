import {Component} from '@angular/core';
import {LoadingController, NavParams, Platform} from 'ionic-angular';


import {FlowService, IHistoricalData} from '../../providers/flow-service/flow-service';
import {TimeSummaryResolution} from "../../models/server/time-summary";
import {Meter} from "../../models/server/meter";

declare const c3: any;

interface IHistoricDataCacheObject {
  data: IHistoricalData,
  timestamp: Date
}

interface IHistoricDataCache {
  hour: IHistoricDataCacheObject,
  day: IHistoricDataCacheObject,
  week: IHistoricDataCacheObject,
  month: IHistoricDataCacheObject
}

@Component({
  templateUrl: 'historic.html',
  providers: [FlowService]
})
export class HistoricPage {
  meter: Meter;
  chart: any;
  // yAxisNameCurrent: string = 'Total gallons per day';
  // yAxisNameLast: string = 'Total gallons per day';
  // resolution: TimeSummaryResolution = TimeSummaryResolution.Day;
  // flowMetaData: any = this.flowService.getNewFlowMetaDataObj();
  initialLoad: boolean = true;

  showErrorMessage: boolean = false;
  showNoDataMessage: boolean = false;
  showLoadingMessage: boolean = true;
  showChart: boolean = false;
  // isMeterData: boolean = true;

  cachedData: IHistoricDataCache;
  
  // currentlyHighlightedResolution: TimeSummaryResolution;
  
  CACHE_REFRESH_PERIOD_MINIMUM_MS = 60 * 1000;


  constructor(navParams: NavParams,
              private flowService: FlowService, private loadingCtrl: LoadingController,
              private platform: Platform) {
    this.meter = navParams.get('meter');

    this.cachedData = {
      hour: {
        data: this.flowService.formatSummaryData([], TimeSummaryResolution.Hour, 'Total gallons per hour'),
        timestamp: new Date(0)
      },
      day: {
        data: this.flowService.formatSummaryData([], TimeSummaryResolution.Day, 'Total gallons per day'),
        timestamp: new Date(0)
      },
      week: {
        data: this.flowService.formatSummaryData([], TimeSummaryResolution.Week, 'Total gallons per week'),
        timestamp: new Date(0)
      },
      month: {
        data: this.flowService.formatSummaryData([], TimeSummaryResolution.Month, 'Total gallons per month'),
        timestamp: new Date(0)
      }
    };



    this.showChart = true;

    this.selectResolution(TimeSummaryResolution.Day);
  }

  ionViewDidEnter() {

  }

  selectResolution(resolution: TimeSummaryResolution) {
    // this.currentlyHighlightedResolution = resolution;
    this.redrawChart(resolution);
    if (this.cachedDataAgeMs(resolution) > this.CACHE_REFRESH_PERIOD_MINIMUM_MS) {
      this.refreshData(resolution);
    }
  }

  cachedDataAgeMs(resolution: TimeSummaryResolution): number {
    if (resolution === TimeSummaryResolution.Hour) {
      return new Date().getTime() - this.cachedData.hour.timestamp.getTime();
    } else if (resolution === TimeSummaryResolution.Day) {
      return new Date().getTime() - this.cachedData.day.timestamp.getTime();
    } else if (resolution === TimeSummaryResolution.Week) {
      return new Date().getTime() - this.cachedData.week.timestamp.getTime();
    } else {
      return new Date().getTime() - this.cachedData.month.timestamp.getTime();
    }
  }

  updateCachedData(data: IHistoricalData, resolution: TimeSummaryResolution){
    if (resolution === TimeSummaryResolution.Hour) {
      this.cachedData.hour.data = data;
      this.cachedData.hour.timestamp = new Date();
    } else if (resolution === TimeSummaryResolution.Day) {
      this.cachedData.day.data = data;
      this.cachedData.day.timestamp = new Date();
    } else if (resolution === TimeSummaryResolution.Week) {
      this.cachedData.week.data = data;
      this.cachedData.week.timestamp = new Date();
    } else if (resolution === TimeSummaryResolution.Month) {
      this.cachedData.month.data = data;
      this.cachedData.month.timestamp = new Date();
    }
  }

  getCachedData(resolution: TimeSummaryResolution): IHistoricalData {
    if (resolution === TimeSummaryResolution.Hour) {
      return this.cachedData.hour.data;
    } else if (resolution === TimeSummaryResolution.Day) {
      return this.cachedData.day.data;
    } else if (resolution === TimeSummaryResolution.Week) {
      return this.cachedData.week.data;
    } else if (resolution === TimeSummaryResolution.Month) {
      return this.cachedData.month.data;
    } else {
      return this.cachedData.day.data;
    }
  }

  refreshData(resolution: TimeSummaryResolution) {

    if (this.meter.id === undefined){
      console.log("Meter was not saved to server, unable to load historic data.");
      return;
    }

    let loading = this.loadingCtrl.create({});

    // if (this.initialLoad) {
      loading.present();
    // }

    console.log('Refreshing data for resolution: ' + resolution);

    this.flowService.getMeterHistoricalData(this.meter.id, resolution)
    .then(data => {

      this.showLoadingMessage = false;

      this.updateCachedData(data, resolution);

      this.redrawChart(resolution);

      // if (this.initialLoad) {
        loading.dismiss();
      // }
      this.initialLoad = false;

    })
    .catch(err => {

      this.showErrorMessage = true;

      // if (this.initialLoad) {
        loading.dismiss();
      // }
      this.initialLoad = false;

    })
  }






  redrawChart(resolution: TimeSummaryResolution) {
    // console.log('Drawing chart...');
    const chartData = this.getCachedData(resolution);

    console.log('Drawing chart with data: ' + JSON.stringify(chartData));

    this.chart = null;
    this.chart = c3.generate({
      bindto: '#graph',
      size: {
        height: this.platform.height() - (49 + 64 + 44 + 50),
        width: this.platform.width() - 30
      },
      data: {
        type: 'bar',
        types: {
          Average: 'line'
        },
        columns: [
          chartData.values
        ],
        colors: {
          [FlowService.yAxisNameForResolution(resolution)]: '#00bdf4'
        }
      },
      axis: {
        x: {
          show: true,
          type: 'category',
          categories: chartData.labels
        },
        y: {
          show: true
        }
      },
      tooltip: {
        show: false
      },
      bar: {
        width: {
          ratio: 0.85 // this makes bar width 50% of length between ticks
        }
        // or
        //width: 100 // this makes bar width 100px
      }
    });
  }




  // updateChart() {
  //
  //   console.log('updateChart()');
  //
  //   if (this.meter.id === undefined){
  //     console.log("Meter was not saved to server, unable to load historic data.");
  //     return;
  //   }
  //
  //   let loading = this.loadingCtrl.create({});
  //
  //   if (this.initialLoad) {
  //     loading.present();
  //   }
  //
  //   let query = this.flowService.getSummaryDataQuery(
  //     this.meter.id,
  //     this.flowService.getHistoricStartTime(this.resolution),
  //     moment().add(1, this.resolution).startOf(this.resolution).valueOf(),
  //     this.resolution);
  //
  //   console.log('Starting historical query...');
  //   this.flowService.getMeterData(query)
  //   .then(data => {
  //
  //       this.showLoadingMessage = false;
  //
  //       console.log('Loaded historical data');
  //
  //       let flowData = this.utilityService.convertAPIResponse(data);
  //
  //       if (!flowData.success) {
  //         console.log('Error retrieving historic data');
  //
  //         if (this.initialLoad) {
  //           loading.dismiss();
  //         }
  //
  //         this.showErrorMessage = true;
  //       } else if (flowData.data.length === 0){
  //         console.log('data length was zero');
  //         this.showNoDataMessage = true;
  //       } else {
  //
  //         console.log('Pushing data to chart.');
  //
  //         this.zone.run(() => {
  //           console.log('original flow data', JSON.stringify(flowData));
  //           let formattedFlowData = this.flowService.formatSummaryData(
  //             flowData.data,
  //             this.resolution,
  //             this.yAxisNameCurrent
  //           );
  //           console.log('formattedFlowData', JSON.stringify(formattedFlowData));
  //           this.generateChart(formattedFlowData);
  //           // this.flowMetaData = formattedFlowData.metaData;
  //         });
  //
  //
  //       }
  //
  //
  //
  //       if (this.initialLoad) {
  //         loading.dismiss();
  //       }
  //
  //       this.initialLoad = false;
  //     }
  //   );
  // }
}
