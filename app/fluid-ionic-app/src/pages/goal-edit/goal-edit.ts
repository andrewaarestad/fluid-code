import {Component} from '@angular/core';
import {NavController, NavParams, AlertController} from 'ionic-angular';
import {Validators, FormBuilder, FormGroup} from '@angular/forms';

import {GoalService} from '../../providers/goal-service/goal-service';
import {MeterService} from '../../providers/meter-service/meter-service';
import {UtilityService} from '../../providers/utility-service/utility-service';
import {Goal} from "../../models/server/goal";
import {Meter} from "../../models/server/meter";
import {AuthService} from "../../providers/auth-service/auth-service";


@Component({
  templateUrl: 'goal-edit.html',
  providers: [GoalService]
})
export class GoalEditPage {
  meter: Meter;
  goal: Goal;
  edit?: FormGroup;
  index: number;

  constructor(private navCtrl: NavController, navParams: NavParams, private authService: AuthService,
              private formBuilder: FormBuilder, public alertCtrl: AlertController,
              private goalService: GoalService, private utilityService: UtilityService,
              private meterService: MeterService,) {
    this.meter = navParams.get('meter');
    this.goal = navParams.get('goal');
    this.index = navParams.get('index');

    // If goal not passed in that means user is creating new goal
    // Fill in default values
    if (!this.goal && this.authService.currentUser) {
      try {
        this.goal = new Goal(this.meter, this.authService.currentUser.u);
      } catch (err) {
        console.log('Error creating goal: ', err);
        this.utilityService.displayToast("Error creating goal, meter was not saved to the server.");
      }
    }


    if (this.goal){

      this.edit = this.formBuilder.group({
        name: [this.goal.name, Validators.required],
        target: [this.goal.target, Validators.required],
        timePeriod: [this.goal.timePeriod, Validators.required]
      });

      console.log('meter', this.meter);
      console.log('goal', this.goal);
    }

  }

  ionViewLoaded() {

  }

  submitGoalUpdates() {
    
    if (this.meter.id && this.edit){
      this.goal.name = this.edit.value.name;
      this.goal.target = this.edit.value.target;
      this.goal.timePeriod = this.edit.value.timePeriod;
      this.goal.meterId = this.meter.id;

      if (this.goal.id === undefined) {
        this.createNewGoal(this.goal);
        return;
      } else {

        this.goalService.updateGoal(this.goal)
        .then(data => {
          let goalResponse = UtilityService.convertAPIResponse(data);

          if (!goalResponse.success) {
            console.log('something went wrong.');
            this.utilityService.displayToast('Something went wrong updating the goal. Please try again.');
            return;
          }

          console.log('updated it.');
          this.meter.goals[this.index] = goalResponse.data.goal;
          this.navCtrl.pop();
          this.meterService.reloadMeters = true;
          this.utilityService.displayToast('Updated goal.');
          // this.navCtrl.setRoot(MetersPage);
        })
      }
    }



  }

  createNewGoal(goal: Goal) {
    this.goalService.addGoal(goal)
    .then(data => {
      let goalResponse = UtilityService.convertAPIResponse(data);

      if (!goalResponse.success) {
        console.log('something went wrong.');
        this.utilityService.displayToast('Something went wrong creating the goal. Please try again.');
        return;
      }

      console.log('created it.');
      this.meter.goals.push(goalResponse.data);
      this.navCtrl.pop();
      this.meterService.reloadMeters = true;
      this.utilityService.displayToast('Created goal.');
      // this.navCtrl.setRoot(MetersPage);
    })
  }

  deleteGoalConfirmation() {
    let confirm = this.alertCtrl.create({
      title: 'Remove this goal?',
      // message: 'To add this meter again in the future you will need to repeat the original set up procedure.',
      buttons: [
        {
          text: 'Cancel',
          handler: () => {
            // Do something?
          }
        },
        {
          text: 'Remove',
          handler: () => {
            this.deleteGoal();
          }
        }
      ]
    });

    confirm.present();
  }

  deleteGoal() {
    if (this.goal.id === undefined){
      return Promise.resolve();
    } else {
      this.goalService.deleteGoal(this.goal.id)
      .then(data => {
        let goalResponse = UtilityService.convertAPIResponse(data);

        if (!goalResponse.success) {
          console.log('something went wrong.');
          this.utilityService.displayToast('Something went wrong removing the goal. Please try again.');
          return;
        }

        console.log('deleted it.');
        this.meter.goals.splice(this.index);
        this.navCtrl.pop();
        this.meterService.reloadMeters = true;
        this.utilityService.displayToast('Removed goal.');
        // this.navCtrl.setRoot(MetersPage);
      });
    }

  }

}
