import { Injectable } from '@angular/core';
import { Platform } from 'ionic-angular';

/*
  Generated class for the SettingsService provider.

  See https://angular.io/docs/ts/latest/guide/dependency-injection.html
  for more info on providers and Angular 2 DI.
*/

enum Endpoint {
  Localhost,
  Dev,
  Production
}

@Injectable()
export class SettingsService {
  endpoint: Endpoint = Endpoint.Production;
  API_ENDPOINT: string;
  public IONIC_APP_ID: string;

  constructor(platform: Platform) {
    // Set dev vs prod settings
    if (this.endpoint == Endpoint.Localhost) {
      
      this.API_ENDPOINT = 'http://localhost:3001/api/v1/';
      this.IONIC_APP_ID = '00adebf9'; // fluid-dev project
  
      
    } else if (this.endpoint == Endpoint.Dev) {
      
      this.API_ENDPOINT = 'https://api-dev.fluidwatermeter.com/api/v1/';
      this.IONIC_APP_ID = '00adebf9'; // fluid-dev project
  
      
    } else {
      
      this.API_ENDPOINT = 'https://api.fluidwatermeter.com/api/v1/';
      this.IONIC_APP_ID = 'db7644a4'; // fluid-ionic-app project
  
    }
  }

  getAPIEndpoint() {
    return this.API_ENDPOINT;
  }

  getAPIClientKey() {
    return '';
  }

}
