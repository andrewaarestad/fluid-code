import { Component } from '@angular/core';
import { NavController, LoadingController, AlertController } from 'ionic-angular';
import {Validators, FormBuilder, FormGroup} from '@angular/forms';

import { AuthService } from '../../providers/auth-service/auth-service';
import {UserService} from '../../providers/user-service/user-service';
import { UtilityService } from '../../providers/utility-service/utility-service';

import { MetersPage } from '../meters/meters';

@Component({
  templateUrl: 'register.html',
  providers: [UserService]
})
export class RegisterPage {
  register: FormGroup;
  public registeredUser: any;

  constructor(public navCtrl: NavController, private userService: UserService,
    private formBuilder: FormBuilder, private alertCtrl: AlertController,
    private loadingCtrl: LoadingController, private authService: AuthService,
    private utilityService: UtilityService) {
  
    this.register = this.formBuilder.group({
      email: ['', Validators.required],
      password: ['', Validators.compose([Validators.required, Validators.minLength(6)])],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      acceptTerms: [false, Validators.requiredTrue]
    });
    
  }

  ionViewLoaded() {
  
  }

  submitRegistration(event: any){
    let loading = this.loadingCtrl.create({});
    loading.present();
    event.preventDefault();

    this.userService.createUser(this.register.value)
      .then(data => {
        this.registeredUser = UtilityService.convertAPIResponse(data);
        loading.dismiss().then(() => {
          if (this.registeredUser.success) {
            this.authService.setLogin(this.registeredUser.data.user, this.registeredUser.data.token);
            this.navCtrl.setRoot(MetersPage);
            this.utilityService.displayToast('Account created!');
          } else {
            this.registrationError(this.registeredUser.error);
          }
        });
      }
    );
  }

  registrationError(error: any) {
    let alert = this.alertCtrl.create({
      title: 'Error',
      subTitle: error,
      buttons: ['OK']
    });
    alert.present();
  }
}
