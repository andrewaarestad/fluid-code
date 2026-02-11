
import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, NgModule } from '@angular/core';
import { IonicApp, IonicModule } from 'ionic-angular';
// import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import {Globalization} from '@ionic-native/globalization/ngx';

import {MyApp} from './app.component';
import {SettingsService} from "../providers/settings-service/settings-service";
import {AuthService} from "../providers/auth-service/auth-service";
import {AlertEditPage} from "../pages/alert-edit/alert-edit";
import {AlertsPage} from "../pages/alerts/alerts";
import {GoalsPage} from "../pages/goals/goals";
import {GoalEditPage} from "../pages/goal-edit/goal-edit";
import {HistoricPage} from "../pages/historic/historic";
import {LoginPage} from "../pages/login/login";
import {MeterDetailsPage} from "../pages/meter-details/meter-details";
import {MeterEditPage} from "../pages/meter-edit/meter-edit";
import {MeterSetupPage} from "../pages/meter-setup/meter-setup";
import {MetersPage} from "../pages/meters/meters";
import {ProfilePage} from "../pages/profile/profile";
import {ProfileEditPage} from "../pages/profile-edit/profile-edit";
import {RealtimePage} from "../pages/realtime/realtime";
import {RegisterPage} from "../pages/register/register";
import {SharingPage} from "../pages/sharing/sharing";
import {TabsPage} from "../pages/tabs/tabs";
import {CommaSeparatedNumberPipe} from "../pipes/comma-separated-number.pipe";
import {MeterService} from "../providers/meter-service/meter-service";
import {AlertService} from "../providers/alert-service/alert-service";
import {FlowService} from "../providers/flow-service/flow-service";
import {GoalService} from "../providers/goal-service/goal-service";
import {SharingService} from "../providers/sharing-service/sharing-service";
import {UserService} from "../providers/user-service/user-service";
import {UtilityService} from "../providers/utility-service/utility-service";
import {NativePageTransitions} from "@ionic-native/native-page-transitions/ngx";
import {DashboardService} from "../providers/dashboard-service/dashboard-service";
import {AppVersion} from "@ionic-native/app-version/ngx";
import {StreamingService} from "../providers/streaming-service/streaming-service";
import {FluidErrorHandler} from "../util/fluid-error-handler";
import {SplashScreen} from "@ionic-native/splash-screen/ngx";
// import {HttpModule} from "@angular/http";
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  declarations: [
    MyApp,
    AlertEditPage,
    AlertsPage,
    GoalEditPage,
    GoalsPage,
    HistoricPage,
    LoginPage,
    MeterDetailsPage,
    MeterEditPage,
    MeterSetupPage,
    MetersPage,
    ProfilePage,
    ProfileEditPage,
    RealtimePage,
    RegisterPage,
    SharingPage,
    TabsPage,
    CommaSeparatedNumberPipe
  ],
  imports: [
    HttpClientModule,
    BrowserModule,
    IonicModule.forRoot(MyApp)
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    MyApp,
    AlertEditPage,
    AlertsPage,
    GoalEditPage,
    GoalsPage,
    HistoricPage,
    LoginPage,
    MeterDetailsPage,
    MeterEditPage,
    MeterSetupPage,
    MetersPage,
    ProfilePage,
    ProfileEditPage,
    RealtimePage,
    RegisterPage,
    SharingPage,
    TabsPage
  ],
  providers: [
    Globalization,
    StatusBar,
    SplashScreen,
    {provide: ErrorHandler, useClass: FluidErrorHandler},
    SettingsService,
    AuthService,
    MeterService,
    AlertService,
    FlowService,
    GoalService,
    SharingService,
    UserService,
    UtilityService,
    NativePageTransitions,
    DashboardService,
    AppVersion,
    StreamingService
  ]
})
export class AppModule {}
