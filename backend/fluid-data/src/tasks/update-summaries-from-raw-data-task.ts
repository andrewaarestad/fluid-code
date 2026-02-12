import {ITaskResult, Task} from 'ts-kue-worker';
import {AlertsAlgorithms} from '../algorithms/alerts';
import {ISplitDataUpload, MeterDataAlgorithms} from '../algorithms/meter-data';
import {P1Firmware} from '../interfaces/p1-firmware';
import {Meter} from '../models/database/meter';
import {DaySummary} from '../models/database/summaries/day-summary';
import {HourSummary} from '../models/database/summaries/hour-summary';
import {MonthSummary} from '../models/database/summaries/month-summary';
import {WeekSummary} from '../models/database/summaries/week-summary';
import {YearSummary} from '../models/database/summaries/year-summary';
import {IDynamoRecord} from '../models/local/dynamo-record';
import {UploadRawDataToDynamoTask} from './upload-raw-data-to-dynamo-task';


export interface IUpdateSummariesFromRawDataTaskTaskParams {
  meterId: number,
  particleId: string,
  uploadedData: any
}

export class UpdateSummariesFromRawDataTask extends Task {

  public static maxConcurrent = 1;

  private flowCount = 0;

  constructor(public serializedParams: IUpdateSummariesFromRawDataTaskTaskParams, private meter: Meter, private parsedUploadedData: IDynamoRecord) {
    super();
  }

  public static build(serializedParams: IUpdateSummariesFromRawDataTaskTaskParams): Promise<UpdateSummariesFromRawDataTask> {

    let parsedUploadedData: IDynamoRecord | null = null;
    const record = P1Firmware.parseUploadedData(serializedParams.uploadedData, serializedParams.particleId);
    if (record) {
      parsedUploadedData = record;
    }

    if (serializedParams.meterId && serializedParams.particleId && parsedUploadedData) {
      let p2 = parsedUploadedData;

      return new Promise((resolve, reject) => {
        Meter.where<Meter>({id: serializedParams.meterId}).fetchIgnoringReadAcl()
        .then(meter => {
          if (meter) {
            const task = new UpdateSummariesFromRawDataTask(serializedParams, meter, p2);
            resolve(task);
          } else {
            reject(new Error('Couldnt load meter for task: ' + serializedParams.meterId));
          }
        });
      });

    } else {
      return Promise.reject(new Error('Invalid task: ' + JSON.stringify(serializedParams)));
    }
  }

  public workerRun(): Promise<ITaskResult> {

    if (!this.parsedUploadedData) {
      return Promise.resolve({
        success: false
      });
    }


    // 1.  Fetch meter

    return Meter.where<Meter>({id: this.meter.id}).fetchIgnoringReadAcl()
    .then(meter => {
      return meter ? Promise.resolve(meter) : Promise.reject(new Error('Meter not found: ' + this.meter.id));
    })
    .then(m => {

      // 2.  Update TimeSummaries based on dynamo data

      this.meter = m;

      if (this.parsedUploadedData.flows){
        this.flowCount += this.parsedUploadedData.flows.length;
      }


      const years = MeterDataAlgorithms.sortDataIntoTimeGroupings([this.parsedUploadedData], 'year');
      // console.log('Updating summaries with data from ' + Object.values(years).length + ' years.');
      return Promise.all(Object.values(years).map((year: ISplitDataUpload) => {
        return this.updateYear(year);
      }));


    })
    .then(() => {

      // 3.  Update Alerts

      return AlertsAlgorithms.updateAlertsForMeter(this.meter, [this.parsedUploadedData]);


    })
    .then(() => {

      // 4.  Schedule the dynamo upload

      // console.log('Scheduling dynamo upload');

      return new UploadRawDataToDynamoTask({
        meterId: this.meter.id,
        particleId: this.serializedParams.particleId,
        uploadedData: this.serializedParams.uploadedData
      }, this.parsedUploadedData).submit();


    })
    .then(() => {

      return Promise.resolve({
        success: true,
        consoleMessage: 'p: ' + this.meter.particleId + ' (' + this.meter.id + ' - ' + this.meter.name + '):, N = ' + this.flowCount + ', gal = ' + this.parsedUploadedData.gallons
      });
    });


  }

  private updateYear(yearData: ISplitDataUpload): Promise<any> {
    //console.log('updateYear');
    let yearSummary: YearSummary;
    return YearSummary.createOrUpdateForData(yearData, this.meter.id)
    .then((y) => {
      yearSummary = y;
      // console.log('now updating weeks');
      const weeks = MeterDataAlgorithms.sortDataIntoTimeGroupings(yearData.data, 'week');
      return Promise.all(Object.values(weeks).map((week: ISplitDataUpload) => {
        return WeekSummary.createOrUpdateForData(week, this.meter.id, yearSummary.id);
      }));
    })
    .then(() => {
      // console.log('now updating months');
      const months = MeterDataAlgorithms.sortDataIntoTimeGroupings(yearData.data, 'month');
      return Promise.all(Object.values(months).map((month: ISplitDataUpload) => {
        return this.updateMonth(month, yearSummary.id);
      }));
    });
  }

  private updateMonth(monthData: ISplitDataUpload, yearId: number): Promise<any> {
    // console.log('updateMonth');
    return MonthSummary.createOrUpdateForData(monthData, this.meter.id, yearId)
    .then(monthSummary => {
      // console.log('now updating days');
      const days = MeterDataAlgorithms.sortDataIntoTimeGroupings(monthData.data, 'day');
      return Promise.all(Object.values(days).map((day: ISplitDataUpload) => {
        return this.updateDay(day, monthSummary.id);
      }));
    });
  }

  private updateDay(dayData: ISplitDataUpload, monthId: number): Promise<any> {
    // console.log('updateDay');
    return DaySummary.createOrUpdateForData(dayData, this.meter.id, monthId)
    .then(daySummary => {
      // console.log('now updating hours');
      const hours = MeterDataAlgorithms.sortDataIntoTimeGroupings(dayData.data, 'hour');
      return Promise.all(Object.values(hours).map((hour: ISplitDataUpload) => {
        return HourSummary.createOrUpdateForData(hour, this.meter.id, daySummary.id);
      }));
    });
  }
}

