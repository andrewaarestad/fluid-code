
import {Component, ViewChild} from '@angular/core';
import { Platform, Nav } from 'ionic-angular';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import {AuthService} from "../providers/auth-service/auth-service";
import {MetersPage} from "../pages/meters/meters";
import {ProfilePage} from "../pages/profile/profile";
import {LoginPage} from "../pages/login/login";

@Component({
  templateUrl: 'app.html'
})
export class MyApp {
  @ViewChild(Nav) nav?: Nav;
  rootPage:any;
  pages: Array<{title: string, component: any, icon: string}> = [];
  isIninitialLoad: boolean = true;

  constructor(platform: Platform, statusBar: StatusBar, splashScreen: SplashScreen, public authService: AuthService) {


    platform.ready().then(() => {
      console.log("platform.ready()");
      // Okay, so the platform is ready and our plugins are available.
      // Here you can do any higher level native things you might need.
      statusBar.styleDefault();
      splashScreen.hide();
    });

    // Listen for updates to the currentUser
    authService.currentUserAnnounced$.subscribe(
      user => {
        console.log("Main.currentUserAnnounced");
        this.checkAuthStatus();
      }
    );

    this.checkAuthStatus();
    this.isIninitialLoad = false;



  }

  checkAuthStatus() {
    console.log("main.checkAuthStatus()");
    if (this.authService.isLoggedIn()) {
      this.isLoggedIn();
    } else {
      this.isNotLoggedIn();
    }
  }

  isLoggedIn() {
    // console.log("isLoggedIn()");
    // Only want to set root page if loading app
    if (this.isIninitialLoad) {
      console.log("Setting root page to MetersPage");
      this.rootPage = MetersPage;
    }

    this.pages = [
      { title: 'Account', component: ProfilePage, icon: 'contact' },
      { title: 'Meters', component: MetersPage, icon: 'speedometer' }
    ];
  }

  isNotLoggedIn() {
    console.log("isNotLoggedIn()");
    // Only want to set root page if loading app
    if (this.isIninitialLoad) {
      this.rootPage = LoginPage;
    }

    this.pages = [
      { title: 'Login', component: LoginPage, icon: 'contact' }
    ];
  }


  openPage(page: any) {
    console.log("openPage()");
    // Reset the content nav to have just this page
    // we wouldn't want the back button to show in this scenario
    if (this.nav) {
      this.nav.setRoot(page.component);
    }
  }
}



//enableProdMode();
