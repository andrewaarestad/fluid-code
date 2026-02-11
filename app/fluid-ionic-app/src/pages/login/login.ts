import {Component} from '@angular/core';
import {NavController, LoadingController, AlertController} from 'ionic-angular';
import {Validators, FormBuilder, FormGroup} from '@angular/forms';

import {AuthService} from '../../providers/auth-service/auth-service';
import {UtilityService} from '../../providers/utility-service/utility-service';

import {RegisterPage} from '../register/register';
import {MetersPage} from '../meters/meters';
import {User} from "../../models/server/user";

@Component({
  templateUrl: 'login.html'
})
export class LoginPage {
  login: FormGroup;
  //authenticatedUser: any;
  
  constructor(public navCtrl: NavController, private formBuilder: FormBuilder,
              private authService: AuthService, private loadingCtrl: LoadingController,
              private alertCtrl: AlertController) {
    
    this.login = this.formBuilder.group({
      email: ['', Validators.required],
      password: ['', Validators.compose([Validators.required, Validators.minLength(6)])],
    });
    
  }
  
  ionViewLoaded() {
  
  }
  
  submitLogin(event: any) {
    event.preventDefault();
    let loading = this.loadingCtrl.create({});
    loading.present();
    
    console.log("Logging in...");
    
    this.authService.login(this.login.value)
    .then((data: any) => {
      const response = UtilityService.convertAPIResponse(data);
      loading.dismiss().then(() => {
        if (response.success) {
          this.loginSuccess(response.data.user, response.data.token);
        } else {
          //console.log("Login error: " + JSON.stringify(data));
          if (response.code === 401){
            this.loginError("Incorrect email or password.");
          } else {
            this.loginError(JSON.stringify(response.error));
          }
        }
      });
    });
  }
  
  loginSuccess(user: User, token: string) {
    this.authService.setLogin(user, token);
    this.navCtrl.setRoot(MetersPage);
  }
  
  loginError(error: any) {
    let alert = this.alertCtrl.create({
      title: 'Error',
      subTitle: error,
      buttons: ['OK']
    });
    alert.present();
  }
  
  goToRegistration() {
    this.navCtrl.push(RegisterPage, {
      // Params here
    });
  }
  
}
