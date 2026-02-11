import {Component} from '@angular/core';
import {NavController, NavParams, AlertController} from 'ionic-angular';
import {Validators, FormBuilder} from '@angular/forms';

import {AlertService} from '../../providers/alert-service/alert-service';
import {MeterService} from '../../providers/meter-service/meter-service';
import {UtilityService} from '../../providers/utility-service/utility-service';
import {AuthService} from '../../providers/auth-service/auth-service';


import * as _ from 'lodash';
import {Alert} from "../../models/server/alert";
import {Meter} from "../../models/server/meter";

@Component({
  templateUrl: 'alert-edit.html',
  providers: [AlertService]
})
export class AlertEditPage {
  meter: Meter;
  alert: Alert;
  index: number;
  alertType: string = "flowRate";
  alertIsFlowRate = true;
  alertIsTemperature = false;
  edit: any;
  notificationRecipients: string[] = [];
  
  constructor(private navCtrl: NavController, navParams: NavParams,
              private formBuilder: FormBuilder, public alertCtrl: AlertController,
              private alertService: AlertService, private utilityService: UtilityService,
              private meterService: MeterService, private authService: AuthService) {

    this.meter = navParams.get('meter');
    this.alert = navParams.get('alert');
    this.index = navParams.get('index');

    if (this.alert){
      if (this.alert.temperatureTrigger_targetTemperature){
        this.alertType = "temperature";
        this.alertIsFlowRate = false;
        this.alertIsTemperature = true;
      } else {
        this.alertType = "flowRate";
        this.alertIsFlowRate = true;
        this.alertIsTemperature = false;
      }
    } else {
      this.alertType = "flowRate";
      this.alertIsFlowRate = true;
      this.alertIsTemperature = false;
    }



    // If alert not passed in that means user is creating new alert
    // Fill in default values
    
    if (!this.alert && this.authService.currentUser) {
      try {
        this.alert = new Alert(this.authService.currentUser.u, this.meter);
      } catch (err) {
        console.log('Error creating alert: ', err);
        this.utilityService.displayToast("Could not create alert, meter was not saved to server.");
        
      }
    }

    if (this.alert){
      //console.log("Parsing alert recipient emails: " + this.alert.notificationEmails);
      //this.notificationRecipients = JSON.parse(this.alert.notificationEmails);
       this.notificationRecipients = this.alert.notifyEmails;

      this.edit = this.formBuilder.group({
        name: [this.alert.name, Validators.required],
        enabled: [this.alert.enabled, Validators.required],
        minimumRate: [this.alert.flowRateTrigger_minimumRate],
        minimumDuration: this.alert.triggerAfterXSeconds ? [this.alert.triggerAfterXSeconds / 60, Validators.required] : null,
        notifyRate: this.alert.notifyEveryXSeconds ? [this.alert.notifyEveryXSeconds / 60, Validators.required] : null,
        thresholdTemperature: [this.alert.temperatureTrigger_targetTemperature],
        notifyIfAbove: [this.alert.notifyIfAbove]
      });

    }


  }

  ionViewLoaded() {

  }

  alertTypeRadioSelectionChanged() {
    console.log("Updating alert type");
    this.alertIsFlowRate = this.alertType === "flowRate";
    this.alertIsTemperature = this.alertType === "temperature";
  }

  addNotificationRecipient() {
    let prompt = this.alertCtrl.create({
      title: 'Add Notification Recipient',
      message: "Enter the email address that you want notified when " + this.edit.value.name + " is triggered.",
      inputs: [
        {
          name: 'email',
          placeholder: 'Email'
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Add',
          handler: data => {
            console.log('Add clicked');
            console.log(data);
            if (this.notificationRecipients) {
              this.notificationRecipients.push(data.email);
            } else {
              this.notificationRecipients = [];
              this.notificationRecipients.push(data.email);
            }
          }
        }
      ]
    });

    prompt.present();
  }

  removeNotificationRecipient(recipientToBeRemoved: string) {
    if (this.notificationRecipients) {
      _.pull(this.notificationRecipients, recipientToBeRemoved);
    }
  }

  submitAlertUpdates() {

    if (this.alertIsTemperature){
      if (this.edit.value.thresholdTemperature === null){
        this.utilityService.displayToast('Please enter a threshold temperature.');
        return;
      }
    } else {
      if (this.edit.value.minimumRate === null){
        this.utilityService.displayToast('Please enter a threshold flow rate.');
        return;
      }
    }

    if (this.meter.id){
      this.alert.name = this.edit.value.name;
      this.alert.enabled = this.edit.value.enabled;
      this.alert.triggerAfterXSeconds = this.edit.value.minimumDuration * 60;
      this.alert.notifyEveryXSeconds = this.edit.value.notifyRate * 60;
      this.alert.notifyEmails = this.notificationRecipients;
      this.alert.meterId = this.meter.id;

      if (this.alertIsFlowRate){
        this.alert.flowRateTrigger_minimumRate = this.edit.value.minimumRate;
        this.alert.temperatureTrigger_targetTemperature = null;
      } else {
        this.alert.flowRateTrigger_minimumRate = null;
        this.alert.temperatureTrigger_targetTemperature = this.edit.value.thresholdTemperature;
      }

      if (this.alert.id === undefined) {
        this.createNewAlert(this.alert);
      } else {
        this.alertService.updateAlert(this.alert)
        .then(data => {
          let alertResponse = UtilityService.convertAPIResponse(data);

          if (!alertResponse.success) {
            console.log('something went wrong.');
            this.utilityService.displayToast('Something went wrong updating the alert. Please try again.');
            return;
          }

          console.log('updated it.');
          this.meter.alerts[this.index] = alertResponse.data;
          this.navCtrl.pop();
          this.meterService.reloadMeters = true;
          this.utilityService.displayToast('Updated alert.');
        });
      }
    }


  }

  createNewAlert(alertData: Alert) {
    this.alertService.addAlert(alertData)
    .then(data => {
      let alertResponse = UtilityService.convertAPIResponse(data);

      if (!alertResponse.success) {
        console.log('something went wrong.');
        this.utilityService.displayToast('Something went wrong creating the alert. Please try again.');
        return;
      }

      console.log('created it.');
      this.meter.alerts.push(alertResponse.data);
      this.navCtrl.pop();
      this.meterService.reloadMeters = true;
      this.utilityService.displayToast('Created alert.');
    })
  }

  deleteAlertConfirmation() {
    let confirm = this.alertCtrl.create({
      title: 'Remove this alert?',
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
            this.deleteAlert();
          }
        }
      ]
    });

    confirm.present();
  }

  deleteAlert() {
    if (this.alert.id === undefined){
      return Promise.resolve();
    } else {
      return this.alertService.deleteAlert(this.alert.id)
      .then(data => {
        let deleteAlertResponse = UtilityService.convertAPIResponse(data);

        if (!deleteAlertResponse.success) {
          console.log('something went wrong.');
          this.utilityService.displayToast('Something went wrong removing the alert. Please try again.');
          return;
        }

        console.log('deleted it.');
        this.meter.alerts.splice(this.index);
        this.navCtrl.pop();
        this.meterService.reloadMeters = true;
        this.utilityService.displayToast('Removed alert.');
      });
    }
  }

}
