import {Request, Response} from 'express';
import {Controller} from 'ts-express-controller';

export class Controller404 {

  public static handler = (req: Request, res: Response) => {
    Controller.errResponse(req,res,'404 Handler')({code: 404, error: 'Cannot ' + req.method + ' ' + req.originalUrl + '.'});
  }

}

