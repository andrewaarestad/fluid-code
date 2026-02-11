import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';

import { AlertEditPage } from '../alert-edit/alert-edit';
import {Alert} from "../../models/server/alert";
import {Meter} from "../../models/server/meter";

@Component({
  templateUrl: 'alerts.html',
})
export class AlertsPage {
  meter: Meter;

  constructor(private navCtrl: NavController, navParams: NavParams) {
    this.meter = navParams.get('meter');
    // console.log(this.meter);
  }

  addAlert() {
    this.navCtrl.push(AlertEditPage, {
      meter: this.meter
    });
  }

  alertSelected(alert: Alert, index: number) {
    this.navCtrl.push(AlertEditPage, {
      meter: this.meter,
      alert: alert,
      index: index
    });
  }
}
