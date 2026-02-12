import e = require('express');
import {Controller} from 'ts-express-controller';
import {IUserRequest} from '../../../../../auth/IUserRequest';
import {AmazonDynamo} from '../../../../../interfaces/amazon-dynamo';
import {IDynamoRecord} from '../../../../../models/local/dynamo-record';
import {Token} from '../../../../../models/postgres/token';
import {DataQueries} from '../../../../../queries/data';


export class QueryDataDownloadController extends Controller {

  constructor(){
    super({
      queryParams: [
        'particleId'
      ]
    });
  }

  protected handleRequest(params: any, req: IUserRequest, res: e.Response) {

    if (!req.query.token) {
      return Promise.reject({code: 401, error: 'must include a token in request query'});
    }
    return Token.getUserForTokenValue(req.query.token)
    .then(user => {
      console.log('loaded user');
      if (user.isAdmin()) {
        return DataQueries.queryRawData(
          params.particleId,
          req.query.timeWindowMinutes,
          req.query.endTimeUnixMs,
          req.query.startTimeUnixMs,
          req.query.verbose === '1'
        );
      } else {
        return Promise.reject({code: 403, error: 'Unauthorized.'});
      }
    });


  }

}
