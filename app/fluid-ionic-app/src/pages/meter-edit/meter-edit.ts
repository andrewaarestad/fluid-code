import {Component} from '@angular/core';
import {NavController, NavParams, AlertController} from 'ionic-angular';
import {Validators, FormBuilder, FormGroup} from '@angular/forms';

import {MeterService} from '../../providers/meter-service/meter-service';
import {UtilityService} from '../../providers/utility-service/utility-service';
import {AuthService} from "../../providers/auth-service/auth-service";

import {MetersPage} from '../meters/meters';
import {Meter} from "../../models/server/meter";
import {User} from '../../models/server/user';

@Component({
  templateUrl: 'meter-edit.html',
})
export class MeterEditPage {
  meter: Meter;
  edit: FormGroup;
  user: User | undefined;

  constructor(private navCtrl: NavController, navParams: NavParams,
              private formBuilder: FormBuilder, private meterService: MeterService,
              private utilityService: UtilityService, public alertCtrl: AlertController,
              private authService: AuthService) {
    this.meter = navParams.get('meter');

    this.user = this.authService.currentUser && this.authService.currentUser.u ? this.authService.currentUser.u : undefined;

    this.edit = this.formBuilder.group({
      name: [this.meter.name, Validators.required],
      costPerGallonUSD: [this.meter.costPerGallonUSD]
    });
  }


  submitMeterUpdates() {

    this.meter.name = this.edit.value.name;
    this.meter.costPerGallonUSD = this.edit.value.costPerGallonUSD;

    return this.meterService.updateMeter(this.meter)
    .then(meterResponse => {
      this.meterService.reloadMeters = true;
      this.navCtrl.pop();
      // this.navCtrl.setRoot(MetersPage);
      this.utilityService.displayToast('Updated meter.');
    });
  }

  deleteMeterConfirmation() {
    let confirm = this.alertCtrl.create({
      title: 'Remove this meter?',
      message: 'To add this meter again in the future you will need to repeat the original set up procedure.',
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
            this.deleteMeter();
          }
        }
      ]
    });

    confirm.present();
  }

  deleteMeter() {
    if (this.meter.id === undefined){
      return Promise.resolve();
    } else {
      return this.meterService.deleteMeter(this.meter.id)
      .then(data => {
        let response = UtilityService.convertAPIResponse(data);

        if (!response.success) {
          console.log('something went wrong: ', JSON.stringify(response));
          this.utilityService.displayToast('Something went wrong removing the meter. Please try again.');
          return;
        }

        console.log('deleted it.');
        this.utilityService.displayToast('Removed meter.');
        this.meterService.reloadMeters = true;
        this.navCtrl.setRoot(MetersPage);
      })
    }
  }

}
