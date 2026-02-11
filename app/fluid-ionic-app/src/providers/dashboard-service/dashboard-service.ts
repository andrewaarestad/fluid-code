import { Injectable } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/map';

import {SettingsService} from '../settings-service/settings-service';
import { AuthService } from '../auth-service/auth-service';

import 'rxjs/add/operator/timeout';
import {HttpClient} from "@angular/common/http";
@Injectable()
export class DashboardService {
  //data: any;
  
  constructor(private http: HttpClient, private settingsService: SettingsService,
              private authService: AuthService) {}
              
              
              
  loadDashboard() {
  
  
    let link = this.settingsService.getAPIEndpoint() + 'dashboard';
    let options = this.authService.getAPIHeaders(true);
  
    return new Promise(resolve => {
    
      this.http.get(link, options)
      // .timeout(5000)
      .subscribe(data => {
        // console.log("Loaded dashboard data: " + JSON.stringify(data));
        resolve(data);
      }, error => {
        resolve(error);
      });
    
    });
    
  }
  

}
