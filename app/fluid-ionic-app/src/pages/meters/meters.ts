import {Component} from '@angular/core';
import {NavController, LoadingController} from 'ionic-angular';

import {AuthService} from '../../providers/auth-service/auth-service';
import {MeterService} from '../../providers/meter-service/meter-service';
import {UtilityService} from '../../providers/utility-service/utility-service';

import {MeterSetupPage} from '../meter-setup/meter-setup';
import {LoginPage} from '../login/login';
import {TabsPage} from '../tabs/tabs';
import {DashboardService} from "../../providers/dashboard-service/dashboard-service";
import {Meter} from "../../models/server/meter";

@Component({
  templateUrl: 'meters.html'
})
export class MetersPage {
  meters: Array<Meter> = [];
  isLoading: boolean = false;
  
  constructor(private navCtrl: NavController, private authService: AuthService, private dashboardService: DashboardService,
              private meterService: MeterService, private loadingCtrl: LoadingController,
              private utilityService: UtilityService) {
  }
  
  ionViewWillEnter() {
    
    console.log("Meter view will enter");
    if (this.meterService.reloadMeters) {
      this.getMeters()
      .then(data => {
          // Used for development purposes to immediately go to meterDetails view
          // this.meterSelected(this.meters[1]);
        }
      );
    } else {
      this.meters = this.meterService.meters;
      this.meters.sort(sortMetersByName);
    }
  

  }
  
  getMeters() {
    let loading = this.loadingCtrl.create({});
    this.isLoading = true;
    
    loading.present();
    
    return new Promise(resolve => {
      this.dashboardService.loadDashboard()
      .then(data => {
          let dashboardResponse = UtilityService.convertAPIResponse(data);
          loading.dismiss();
          this.isLoading = false;
          
          if (!dashboardResponse.success) {
            if (dashboardResponse.code === 401) {
              this.authService.logout();
              this.navCtrl.setRoot(LoginPage);
            }
            resolve(false);
            return null;
          }
          
          this.meterService.processDashboardData(dashboardResponse.data);
          this.meters = this.meterService.meters;
          this.meters.sort(sortMetersByName);
          //console.log("Meters: ");
          //console.log(this.meters);
          this.meterService.reloadMeters = false;
          resolve(true);
        })
      .catch(err => {
        this.utilityService.displayToast("Failed to load meters, please try again.");
        loading.dismiss();
      })
    });
  }
  
  doRefresh(refresher: any) {
    this.getMeters()
    .then(success => {
        refresher.complete();
      }
    );
  }
  
  addMeter() {
    this.navCtrl.push(MeterSetupPage, {});
  }
  
  meterSelected(meter: Meter) {
    //
    // let options: NativeTransitionOptions = {
    //   direction: 'left',
    //   duration: 500,
    //   slowdownfactor: 3,
    //   slidePixels: 20,
    //   iosdelay: 100,
    //   androiddelay: 150,
    //   fixedPixelsTop: 0,
    //   fixedPixelsBottom: 60
    // };
    //
    //
    // this.nativePageTransitions.slide(options);
    
    //console.log("Meter selected: " + JSON.stringify(meter));
  
  
    this.navCtrl.push(TabsPage, {
      meter: meter,
      selectedIndex: 0
    })
    .then(result => {
      //console.log("Push result: ", result);
    })
    .catch(err => {
      console.log("Push error: ", err);
    })
  
    // this.navCtrl.push(TabsPage, {
    //   meter: meter,
    //   selectedIndex: 0
    // }, {animate: true, direction: 'forward'});
  }
  
  
}

function sortMetersByName(a: Meter,b: Meter) {
  if (a.name < b.name)
    return -1;
  if (a.name > b.name)
    return 1;
  return 0;
}
