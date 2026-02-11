import { Injectable } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/map';

import { SettingsService } from '../settings-service/settings-service';
import { AuthService } from '../auth-service/auth-service';
import {HttpClient} from "@angular/common/http";


@Injectable()
export class SharingService {

  constructor(private http: HttpClient, private settingsService: SettingsService,
  private authService: AuthService) {}

  shareByEmail(meterId: number, email: string) {
    let link = this.settingsService.getAPIEndpoint() + 'meters/' + meterId + '/share?email=' + email;
    let data = {};
    let options = this.authService.getAPIHeaders(true);

    return new Promise(resolve => {

      this.http.post(link, data, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });
    });
  }

  unshareByUserId(meterId: number, userId: number) {
    let link = this.settingsService.getAPIEndpoint() + 'meters/' + meterId + '/unshare?userId=' + userId;
    let data = {};
    let options = this.authService.getAPIHeaders(true);

    return new Promise(resolve => {

      this.http.post(link, data, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });
    });
  }
}
