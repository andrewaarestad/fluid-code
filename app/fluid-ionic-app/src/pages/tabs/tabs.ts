import {Component} from '@angular/core';
import {NavParams} from 'ionic-angular';

import {AuthService} from '../../providers/auth-service/auth-service';

import {MeterDetailsPage} from '../meter-details/meter-details';
import {RealtimePage} from '../realtime/realtime';
import {HistoricPage} from '../historic/historic';
import {AlertsPage} from '../alerts/alerts';
import {GoalsPage} from '../goals/goals';
import {SharingPage} from '../sharing/sharing';
import {Meter} from "../../models/server/meter";
import {User} from "../../models/server/user";

@Component({
  templateUrl: 'tabs.html',
})
export class TabsPage {
  meter: Meter;
  selectedIndex: number;
  params: any = {};
  isMyMeter: boolean = false;
  page: any = {
    details: MeterDetailsPage,
    realtime: RealtimePage,
    historic: HistoricPage,
    alerts: AlertsPage,
    goals: GoalsPage,
    sharing: SharingPage
  };

  constructor(navParams: NavParams,
    public authService: AuthService) {
    this.meter = navParams.get('meter');
    this.selectedIndex = navParams.get('selectedIndex') || 0;
    this.params = {
      meter: this.meter
    };

    if (this.authService.currentUser && this.meter.companyId === User.getActiveCompanyIdForUser(this.authService.currentUser.u)) {
      this.isMyMeter = true;
    }
  }

}
