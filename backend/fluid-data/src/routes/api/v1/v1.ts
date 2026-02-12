import e = require('express');
import {UploadRoute} from './data/upload/post';
import {UploadEventController} from './events/post';
import {GetFirmwareForMeterRoute} from './firmware/update/get';

export class V1ApiRoutes {

  public static buildUnauthenticatedRoutes(): e.Router {

    const router = e.Router();

    // TODO: MOVE THESE TO AN AUTHENTICATED SCHEME

    router.route('/data/upload')
    .post(new UploadRoute().jsonAPI());

    router.route('/data')
    .post(new UploadRoute().jsonAPI());

    router.route('/firmware/update')
    .get(new GetFirmwareForMeterRoute().jsonAPI());

    router.route('/events')
    .post(new UploadEventController().jsonAPI);

    return router;

  }

  // public static buildBearerTokenRoutes(): e.Router {
  //
  //   const router = new AuthenticatedRouter(Auth.authenticatedUser);
  //
  //
  //
  //   return router.router;
  //
  // }
}
