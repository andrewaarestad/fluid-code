import {KueWorker} from 'ts-kue-worker';
import {UpdateSummariesFromRawDataTask} from '../tasks/update-summaries-from-raw-data-task';
import {UploadRawDataToDynamoTask} from '../tasks/upload-raw-data-to-dynamo-task';

export class Worker {


  public start(): Promise<any> {


    const kueWorker = new KueWorker();


    kueWorker.registerTask(UploadRawDataToDynamoTask);

    kueWorker.registerTask<UpdateSummariesFromRawDataTask>(UpdateSummariesFromRawDataTask);

    return Promise.resolve();

  }

}
