import {Component} from '@angular/core';
import {NavController, NavParams, AlertController} from 'ionic-angular';

import {MeterEditPage} from '../meter-edit/meter-edit';
import {Meter} from "../../models/server/meter";
import {User} from "../../models/server/user";
import {AuthService} from "../../providers/auth-service/auth-service";

@Component({
  templateUrl: 'meter-details.html'
})
export class MeterDetailsPage {
  meter: Meter;
  isMyMeter: boolean = false;
  user: User | undefined;

  constructor(private navCtrl: NavController, navParams: NavParams,
    private alertCtrl: AlertController, authService: AuthService) {
    this.meter = navParams.get('meter');
    this.user = authService.currentUser && authService.currentUser.u ? authService.currentUser.u : undefined;

    if (this.user && !this.user.currency) {
      this.user.currency = '$';
    }

    if (this.user && !this.user.units) {
      this.user.units = 'Imperial';
    }

    if (authService.currentUser && this.meter.companyId === User.getActiveCompanyIdForUser(authService.currentUser.u)) {
      this.isMyMeter = true;
    }
  }

  editMeter() {
    this.navCtrl.push(MeterEditPage, {
      meter: this.meter
    });
  }

  showMeterOfflineMessage() {
    let alert = this.alertCtrl.create({
      title: 'Meter Offline',
      subTitle: this.meter.name + ' is currently offline and has no realtime data to show.',
      buttons: ['OK']
    });

    alert.present();
  }

}
