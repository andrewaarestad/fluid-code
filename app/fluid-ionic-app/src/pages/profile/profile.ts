import {Component} from '@angular/core';
import {NavController, Platform} from 'ionic-angular';
import {Subscription} from 'rxjs/Subscription';

import {AuthService} from '../../providers/auth-service/auth-service';
import {MeterService} from '../../providers/meter-service/meter-service';
import {LoginPage} from '../login/login';
import {ProfileEditPage} from '../profile-edit/profile-edit';
import {User} from "../../models/server/user";
import {AppVersion} from "@ionic-native/app-version/ngx";

/*
  Generated class for the ProfilePage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  templateUrl: 'profile.html'
})
export class ProfilePage {
  profile: User | null;
  // subscription: Subscription ;
  
  appVersionString?: string;

  constructor(private navCtrl: NavController, private authService: AuthService,
              private meterService: MeterService, appVersion: AppVersion, platform: Platform) {

    this.appVersionString = undefined;

    this.profile = authService.currentUser ? authService.currentUser.u : null;

    // Listen for updates to the currentUser
    authService.currentUserAnnounced$.subscribe(user => {
        if (user && user.u) {
          this.profile = user.u;
        }
    });
    
    
  
    let versionCode: string | number = 'browser';
    if (platform.is('cordova')) {
  
      appVersion.getVersionCode()
      .then(c => {
        versionCode = c;
        return appVersion.getVersionNumber();
      })
      .then(versionNumber => {
        this.appVersionString = versionNumber + " (" + versionCode + ")";
      })
    }
  }

  editProfile() {
    this.navCtrl.push(ProfileEditPage, {
      profile: this.profile
    });
  }

  logout(event: any) {
    this.navCtrl.setRoot(LoginPage);
    this.authService.logout();
    this.meterService.reloadMeters = true;
  }
}
