import express = require('express');

import * as path from 'path';
import * as PJSON from 'pjson';
import {CrudConfig} from 'ts-crud';
import {ControllerConfig} from 'ts-express-controller';
import {Controller404} from './404';
import {V1ApiRoutes} from './api/v1/v1';


export class Routes {

  public static register(app: express.Application) {

    ControllerConfig.packageConfig.packageName = PJSON.name;
    ControllerConfig.packageConfig.packageDescription = PJSON.description;
    ControllerConfig.packageConfig.packageVersion = PJSON.version;

    CrudConfig.setControllerConfig(PJSON.name, PJSON.description, PJSON.version);

    app.use(express.static(path.join(__dirname, 'public')));


    app.use('/api/v1', V1ApiRoutes.buildUnauthenticatedRoutes());

    app.use(Controller404.handler);
  }


}
