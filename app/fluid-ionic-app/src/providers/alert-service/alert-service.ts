import { Injectable } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/map';

import { SettingsService } from '../settings-service/settings-service';
import { AuthService } from '../auth-service/auth-service';
import {Alert} from "../../models/server/alert";
import {HttpClient} from "@angular/common/http";

@Injectable()
export class AlertService {

  constructor(private http: HttpClient, private settingsService: SettingsService,
  private authService: AuthService) {}

  addAlert(alertData: Alert) {

    if (alertData.userId === undefined){
      if (this.authService.currentUser && this.authService.currentUser.u.id) {
        alertData.userId = this.authService.currentUser.u.id;
      } else {
        return Promise.reject("Couldn't get current user id for alert.");
      }
    }

    // alertData.notificationEmails = JSON.stringify(alertData.notificationEmails) as any;

    let link = this.settingsService.getAPIEndpoint() + 'alerts';
    let options = this.authService.getAPIHeaders(true);
    let data = JSON.stringify(alertData);

    console.log(data);

    return new Promise(resolve => {

      this.http.post(link, data, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });
    });
  }

  updateAlert(alert: Alert) {
    if (alert.id === undefined){
      return Promise.reject(new Error("Tried to update an alert without an id."))
    } else {
      let link = this.settingsService.getAPIEndpoint() + 'alerts/' + alert.id;
      let options = this.authService.getAPIHeaders(true);
      // alert.notificationEmails = JSON.stringify(alert.notificationEmails) as any;
      let data = JSON.stringify(alert);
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

  deleteAlert(alertId: number) {
    let link = this.settingsService.getAPIEndpoint() + 'alerts/' + alertId;
    let options = this.authService.getAPIHeaders(true);

    return new Promise(resolve => {

      this.http.delete(link, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });
    });
  }
}
