import { Injectable } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/map';

import {SettingsService} from '../settings-service/settings-service';
import { AuthService } from '../auth-service/auth-service';
import {User} from "../../models/server/user";
import {HttpClient} from "@angular/common/http";

@Injectable()
export class UserService {
  data: any;

  constructor(private http: HttpClient, private settingsService: SettingsService,
   private authService: AuthService) {}

  public createUser(userData: User) {
    let signupData = {
      user: {
        email: userData.email,
        password: userData.password,
        firstName: userData.firstName,
        lastName: userData.lastName
      }
    };

    // let link = this.settingsService.getAPIEndpoint() + 'users';
    let link = this.settingsService.getAPIEndpoint() + 'signup?clientKey=' + this.settingsService.API_CLIENT_KEY;
    let data = JSON.stringify(signupData);
    let options = this.authService.getAPIHeaders(false);

    return new Promise(resolve => {

      this.http.post(link, data, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });

    });
  }

  public getUserById(userId: number | undefined) {
    if (userId) {
      let link = this.settingsService.getAPIEndpoint() + 'users/' + userId;
      let options = this.authService.getAPIHeaders(true);

      return new Promise(resolve => {

        this.http.get(link, options)
        .subscribe(data => {
          resolve(data);
        }, error => {
          resolve(error);
        });
      });
    }

    return;
  }
}
