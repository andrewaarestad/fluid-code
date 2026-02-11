import {Component} from '@angular/core';
import {NavController, NavParams} from 'ionic-angular';

import {GoalEditPage} from '../goal-edit/goal-edit';
import {Goal} from "../../models/server/goal";
import {Meter} from "../../models/server/meter";
import {User} from "../../models/server/user";
import {MeterService} from "../../providers/meter-service/meter-service";
import {AuthService} from "../../providers/auth-service/auth-service";

@Component({
  templateUrl: 'goals.html'
})
export class GoalsPage {
  meter: Meter;
  user: User | undefined;
  units: string;

  constructor(private navCtrl: NavController, navParams: NavParams, private meterService: MeterService, private authService: AuthService) {
    this.meter = navParams.get('meter');
    this.meter.goals.sort(sortGoals);
    this.user = this.authService.currentUser && this.authService.currentUser.u ? this.authService.currentUser.u : undefined;
    if (this.user && this.user.units === 'Metric') {
      this.units = 'liters';
    } else {
      this.units = 'gallons';
    }
  }

  doRefresh(refresher: any) {
    console.log('Refreshing goals...');
    if (!this.meter || !this.meter.id) {
      return;
    }
    this.meterService.getMeter(this.meter.id)
    .then(m => {
      this.meter = m;
      this.meter.goals.sort(sortGoals);
      refresher.complete();
    })
    .catch(err => {
      console.log('Error refreshing meter: ', err);
      refresher.complete();
    })
  }

  goalSelected(goal: Goal, index: number) {
    console.log(index);
    this.navCtrl.push(GoalEditPage, {
      meter: this.meter,
      goal: goal,
      index: index
    });
  }

  addGoal() {
    this.navCtrl.push(GoalEditPage, {
      meter: this.meter
    });
  }

}

function getGoalTimePeriodIndex(goal: Goal) {
  if (goal.timePeriod === 'day'){
    return 1;
  } else if (goal.timePeriod === 'week'){
    return 2;
  } else if (goal.timePeriod === 'month'){
    return 3;
  } else {
    return 4;
  }
}


function sortGoals(a: Goal,b: Goal) {
  if (getGoalTimePeriodIndex(a) < getGoalTimePeriodIndex(b))
    return -1;
  if (getGoalTimePeriodIndex(a) > getGoalTimePeriodIndex(b))
    return 1;
  return 0;
}
