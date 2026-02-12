import express = require('express');

import * as path from 'path';
import * as PJSON from 'pjson';
import {CrudConfig} from 'ts-crud';
import {ControllerConfig} from 'ts-express-controller';
import {V1AdminRoutes} from './admin/v1/v1-admin-routes';
import {V1ApiRoutes} from './api/v1/v1-api-routes';
import {Controller404} from './errors/404';

export class Routes {

  public static register(app: express.Application) {

    ControllerConfig.packageConfig.packageName = PJSON.name;
    ControllerConfig.packageConfig.packageDescription = PJSON.description;
    ControllerConfig.packageConfig.packageVersion = PJSON.version;

    CrudConfig.setControllerConfig(PJSON.name, PJSON.description, PJSON.version);

    app.use(express.static(path.join(__dirname, 'public')));


    app.use('/api/v1', V1ApiRoutes.buildUnauthenticatedRoutes(), V1ApiRoutes.buildBearerTokenRoutes());

    app.use('/admin/v1', V1AdminRoutes.buildUnauthenticatedRoutes(), V1AdminRoutes.buildBearerTokenRoutes());

    if (process.env.ALLOW_BOOTSTRAP === 'true'){

      app.use('/admin/v1', V1AdminRoutes.buildBootstrapRoutes());
    }

    app.use(Controller404.handler);
  }


}

