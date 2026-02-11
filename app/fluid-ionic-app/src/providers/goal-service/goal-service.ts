import { Injectable } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/map';

import { SettingsService } from '../settings-service/settings-service';
import { AuthService } from '../auth-service/auth-service';
import {Goal} from "../../models/server/goal";
import {HttpClient} from "@angular/common/http";

@Injectable()
export class GoalService {

  constructor(private http: HttpClient, private settingsService: SettingsService,
  private authService: AuthService) {}

  addGoal(goalData: Goal) {

    if (goalData.userId === undefined){
      if (this.authService.currentUser && this.authService.currentUser.u.id) {
        goalData.userId = this.authService.currentUser.u.id;
      } else {
        return Promise.reject("Couldn't get current user id for goal.");
      }
    }

    let link = this.settingsService.getAPIEndpoint() + 'goals';
    let options = this.authService.getAPIHeaders(true);

    delete goalData.progress_percentage;
    delete goalData.progress_lastUpdated;

    let data = JSON.stringify(goalData);

    return new Promise(resolve => {

      this.http.post(link, data, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });
    });
  }

  updateGoal(goal: Goal) {
    if (goal.id === undefined) {
      return Promise.reject(new Error("Tried to update a goal without an id."))
    } else {

      let link = this.settingsService.getAPIEndpoint() + 'goals/' + goal.id;
      let options = this.authService.getAPIHeaders(true);


      delete goal.progress_percentage;
      delete goal.progress_lastUpdated;

      let data = JSON.stringify(goal);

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

  deleteGoal(goalId: number) {
    let link = this.settingsService.getAPIEndpoint() + 'goals/' + goalId;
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
