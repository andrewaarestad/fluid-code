import { Injectable } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/map';

import { SettingsService } from '../settings-service/settings-service';
import { AuthService } from '../auth-service/auth-service';
import {Meter} from "../../models/server/meter";
import {HttpClient} from "@angular/common/http";

@Injectable()
export class MeterService {
  data: any;
  reloadMeters: boolean = true;
  meters: any = [];

  constructor(private http: HttpClient, private settingsService: SettingsService,
  private authService: AuthService) {}

  getMeter(meterId: number): Promise<Meter> {
    let link = this.settingsService.getAPIEndpoint() + 'meters/' + meterId;
    let options = this.authService.getAPIHeaders(true);
    return new Promise((resolve, reject) => {
      console.log("Getting meter...");
      this.http.get(link, options)
      .subscribe((data: any) => {
        let responseBody = null;
        try {
          responseBody = JSON.parse(data._body);
          if (responseBody.data === undefined){
            reject(new Error("Unexpected response body: " + JSON.stringify(responseBody)));
          } else if (!responseBody.success) {
            reject(new Error("Unsuccessful API response: " + JSON.stringify(responseBody)));
          } else {
            resolve(responseBody.data);
          }
        } catch(err){
          reject(new Error("Unable to parse json response: " + data));
        }
      }, error => {
        reject(error);
      });
    });
  }

  addMeter(name: string, particleId: string, companyId: number) {
    let link = this.settingsService.getAPIEndpoint() + 'meters/claim';
    let options = this.authService.getAPIHeaders(true);
    let data = JSON.stringify({
      name: name,
      particleId: particleId,
      companyId: companyId
    });
  
    console.log("Adding meter with name: " + name + ", particleId: " + particleId + ", companyId: " + companyId + ", params: " + JSON.stringify(data));
  
    return new Promise(resolve => {
    
      this.http.post(link, data, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });
    });
  }

  updateMeter(meter: Meter) {
    if (meter.id === undefined){
      return Promise.reject(new Error("Tried to update a meter without an id."));
    } else {
      let link = this.settingsService.getAPIEndpoint() + 'meters/' + meter.id;
      let options = this.authService.getAPIHeaders(true);
      let data = JSON.stringify(meter);
      return new Promise(resolve => {
        this.http.put(link, data, options)
        .subscribe(data => {
          resolve(data);
        }, error => {
          resolve(error);
        });
      });
    }
  }

  deleteMeter(meterId: number) {
    let link = this.settingsService.getAPIEndpoint() + 'meters/' + meterId + '/unclaim';
    let options = this.authService.getAPIHeaders(true);
    
    console.log('Deleting meter with url: ' + link + ', headers: ' + JSON.stringify(options));

    return new Promise(resolve => {

      this.http.post(link, null, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });
    });
  }



  processDashboardData(dashboardData: any) {
    
    let dashboardMeters = dashboardData.meters;
    
    this.meters = [];

    for (let i = 0; i < dashboardMeters.length; i++) {
      let meter = dashboardMeters[i];

      // During development use this to delete locations that don't have any
      // associated meters, since we don't really support the premise of a
      // location currently anyway
      // if (location.meters.length === 0) {
      //   console.log("Meter without location, removing");
      //   console.log(location);
      //   this.deleteLocation(location.id)
      //     .then(data => {
      //       console.log(data)
      //     });
      // }
  
      this.meters.push(meter);
      
      // for (let j = 0; j < location.meters.length; j++) {
      //   let meter = location.meters[j];
      //   meter.locationData = location;
      //
      //   this.meters.push(meter);
      // }
    }
  }

  getMeterIp(meterId: number): Promise<string> {
    let link = this.settingsService.getAPIEndpoint() + 'meters/' + meterId + "/get_ip";
    let options = this.authService.getAPIHeaders(true);
    return new Promise((resolve, reject) => {
      console.log("Getting IP...");
      this.http.get(link, options)
        .subscribe((data: any) => {
          console.log("IP response: " + JSON.stringify(data));
          let responseBody = null;
          try {
            responseBody = JSON.parse(data._body);
            if (responseBody.data === undefined){
              reject(new Error("Unexpected response body: " + JSON.stringify(responseBody)));
            } else {
              const ip = responseBody.data.ip;
              if (typeof ip === "string"){
                resolve(ip);
              } else {
                reject("Unexpected ip: " + ip);
              }
            }
          } catch(err){
            reject(new Error("Unable to parse json response: " + data));
          }
        }, error => {
          reject(error);
        });
    });
  }
}
