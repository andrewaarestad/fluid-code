import e = require('express');
import {Controller} from 'ts-express-controller';
import {IUserRequest} from '../../../../../auth/IUserRequest';
import {AmazonDynamo} from '../../../../../interfaces/amazon-dynamo';
import {IDynamoRecord} from '../../../../../models/local/dynamo-record';
import {DataQueries} from '../../../../../queries/data';


export class QueryDataRoute extends Controller {

  constructor(){
    super({
      queryParams: [
        'particleId'
      ]
    });
  }

  protected handleRequest(params: any, req: IUserRequest, res: e.Response) {

    return DataQueries.queryRawData(
      params.particleId,
      req.query.timeWindowMinutes,
      req.query.endTimeUnixMs,
      req.query.startTimeUnixMs,
      req.query.verbose === '1'
    );


  }

}
