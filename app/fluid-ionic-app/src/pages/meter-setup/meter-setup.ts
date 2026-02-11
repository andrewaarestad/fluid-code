import {Component, ViewChild} from '@angular/core';
import {NavController, Slides, AlertController} from 'ionic-angular';
import {Validators, FormBuilder, FormGroup} from '@angular/forms';
import * as _ from 'lodash';

import {MeterService} from '../../providers/meter-service/meter-service';
import {UtilityService} from '../../providers/utility-service/utility-service';

import {MetersPage} from '../meters/meters';
import {AuthService} from "../../providers/auth-service/auth-service";
import Timer = NodeJS.Timer;
import {User} from "../../models/server/user";

// @TODO Very hacky way to include this library that should be improved.
// Directly grabbing the library in www/index.html
// Based on: https://www.thepolyglotdeveloper.com/2016/01/include-external-javascript-libraries-in-an-angular-2-typescript-project/
declare const SoftAPSetup: any;

/*
  Generated class for the MeterSetupPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  templateUrl: 'meter-setup.html',
})
export class MeterSetupPage {
  @ViewChild('setupSlider') slider?: Slides;

  sap: any;
  wifiPollingIntervalHandle: Timer | null = null;
  selectedNetwork: any;
  networkSelection: FormGroup;
  networkPasswordRequired: boolean = false;
  particleId: string | null = null;

  wifiNetworks: Array<{}> = [];

  setupSlideOptions = {
    pager: false
  };

  constructor(private navCtrl: NavController, private formBuilder: FormBuilder,
              private meterService: MeterService, public alertCtrl: AlertController,
              private utilityService: UtilityService, private authService: AuthService) {
    this.sap = new SoftAPSetup({
      protocol: 'http',
      port: 80,
      keepAlive: true,
      host: '192.168.0.1',
      timeout: 5000  // Make timeout large since wifi scan step takes a while to respond
    });
    this.networkSelection = this.formBuilder.group({
      network: ['', Validators.required],
      password: ['']
    });

  }

  ionViewWillEnter() {
  
    if (this.slider) {
      this.slider.lockSwipes(true);
    }
  }


  ionViewWillLeave() {
    // If the user starts and then leaves the setup flow, need to clearInterval
    // otherwise app will keep searching even after leaving page
    this.stopPollingForWifiSetup();
  }

  onSlideChanged() {
  
    if (this.slider) {
      let currentIndex = this.slider.getActiveIndex();
      console.log('On slide ' + currentIndex);
  
      switch (currentIndex) {
        case 0:
          break;
        case 1:
      
          // console.log("Polling for wifi, user is: " + JSON.stringify(this.authService.currentUser) + " with active company: " + User.getActiveCompanyIdForUser(this.authService.currentUser.u));
      
          this.startPollingForWifiSetup();
          break;
        case 2:
          break;
        case 3:
          break;
        default:
      }
    }
  }
  
  startPollingForWifiSetup() {

    console.log("Starting wifi polling.");

    // Start scanning immediately, then continue scannning every 1 second
    this.scanForDevice();

    // this.wifiPollingIntervalHandle = setInterval(() => {
    //   this.scanForDevice();
    // }, 6000);
  }

  private getPublicKey(): Promise<any> {

    console.log("getPublicKey()");

    function tryKeyFetch(sap: any, tryIdx: number, tryLimit: number, successCallback: (value?: any) => void, failCallback: (reason?: any) => void){
      sap.publicKey((err: Error, publicKey: any) => {
        if (err) {
          console.log("Error in getting public key: " + err, err);
          if (tryIdx < tryLimit){
            console.log("Retrying " + (tryIdx+1) + " / " + tryLimit);
            tryKeyFetch(sap, tryIdx + 1, tryLimit, successCallback, failCallback);
          } else {
            console.log("Calling failCallback");
            failCallback(err);
          }
        } else {

          console.log("Got public key: ", JSON.stringify(publicKey));

          successCallback(publicKey);

          //console.log("this.meterId = " + this.particleId);
          //

        }
      });
    }

    return new Promise((resolve,reject) => {

      tryKeyFetch(this.sap, 0, 10, resolve, reject);




    });
  }

  scanForDevice() {
    console.log("Polling for wifi setup available...");

    this.sap.deviceInfo((err: Error, deviceInfo: any) => {
      if (err) {
        console.log("Error in getting device info: " + err, err);
      } else {
        // Claiming is irrelevant
        console.log('Got meter deviceInfo: ', JSON.stringify(deviceInfo));

        this.stopPollingForWifiSetup();

        // this.zone.run(() => {
        //
        //
        //
        // });

        //console.log("Found particle id: " + data.id);

         console.log("Fetching device public key");




         this.getPublicKey()
        .then(publicKey => {

          console.log("Got public key: " + publicKey);

          this.particleId = deviceInfo.id;

          this.transitionToStepFindWifi();

        })
        .catch(err => {

          console.log("Failed to fetch public key.");

        })

      }
    });





  }

  transitionToStepFindWifi() {
    console.log("transitionToStepFindWifi");
    this.stopPollingForWifiSetup();
    this.scanForWifiNetworks();
  }

  stopPollingForWifiSetup() {
    console.log("Stop polling for wifi setup...");
    if (this.wifiPollingIntervalHandle) {
      clearInterval(this.wifiPollingIntervalHandle);
    }
  }
  
  selectNetwork(ssid: string) {
    console.log("selectNetwork: " + ssid);
    // Need to grab the network object from the array of network objects
    this.selectedNetwork = _.find(this.wifiNetworks, {ssid: ssid});

    this.networkPasswordRequired = !!this.selectedNetwork.sec;
  }

  scanForWifiNetworks() {
    console.log("scanForWifiNetworks");
    this.sap.scan((err: Error, data: any) => {
      if (err) {
        console.log("Error in getting visible networks: " + err, err);
        this.scanForWifiNetworks();
      } else {
        console.log("Got wifi networks.");
        this.wifiNetworks = data;
      }
    });
  }

  connectMeterToNetwork(event: any) {
    event.preventDefault();

    if (this.selectedNetwork.sec) {
      console.log("Captured network password.");
      this.selectedNetwork.password = this.networkSelection.value.password;
    }

    this.configureWifi();
    this.goToSlide(4);
  }

  configureWifi() {
    console.log("Configuring FLUID wifi settings from user inputs.");
    this.sap.configure(this.selectedNetwork, (err: Error, data: any) => {
      console.log("Configure complete.", err, data);
      this.sap.connect((err: Error, data: any) => {
        console.log("Device is attempting to connect to the AP...", err, data);
      });
    });
  }

  setupComplete() {
    // let locationData: any;
    // let locationId: string;
    // let meterName: string = 'My meter';
    // let newMeterData: any;
    //
    console.log("Setup complete: " + this.particleId);
    let companyId: number | null = null;
    if (this.authService.currentUser) {
      companyId = User.getActiveCompanyIdForUser(this.authService.currentUser.u);
    }
    if (companyId !== null){
      if (this.particleId){
        return this.meterService.addMeter('New Meter', this.particleId, companyId)
        .then(meterData => {
          const response = UtilityService.convertAPIResponse(meterData);
          if (!response.success) {
            console.log('Error adding new meter.');
            this.displayAddMeterError();
            return;
          }
          this.meterService.reloadMeters = true;
          this.utilityService.displayToast('Meter added!');
          this.navCtrl.setRoot(MetersPage);
        });
      } else {
        return Promise.resolve();
      }
    } else {
      console.log("Company ID was null...");
    }




  }

  goToSlide(slideNumber: number) {
    if (slideNumber === 0) {
      console.log("Clearing meterId");
      this.particleId = null;
    }
  
  
    if (this.slider) {
      this.slider.lockSwipes(false);
      this.slider.slideTo(slideNumber, 500);
  
      this.slider.lockSwipes(true);
    }
  }
  
  displayAddMeterError() {
    let alert = this.alertCtrl.create({
      title: 'Something went wrong.',
      subTitle: 'Please try adding the meter again.',
      buttons: [{
        text: 'Ok',
        handler: () => {
          let navTransition = alert.dismiss();

          navTransition.then(() => {
            this.goToSlide(0);
          });

          return false;
        }
      }]
    });

    alert.present();
  }
}
