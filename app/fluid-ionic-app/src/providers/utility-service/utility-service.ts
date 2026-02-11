import { Injectable } from '@angular/core';
import 'rxjs/add/operator/map';
import { ToastController } from 'ionic-angular';

@Injectable()
export class UtilityService {

  constructor(public toastCtrl: ToastController) {}

  displayToast(message: string) {
    let toast = this.toastCtrl.create({
      message: message,
      duration: 3000
    });
    toast.present();
  }

  // getTimestampFromMongoID(ID) {
  //   return moment(new Date(parseInt(ID.slice(0,8), 16)*1000)).fromNow();
  // }

  static convertAPIResponse(response: any) {
    return response;
    // try {
    //   const responseBody = JSON.parse(response._body);
    //   return responseBody;
    // } catch (err) {
    //   console.log('Failed to parse JSON response: ' + JSON.stringify(response));
    //   console.log(err);
    // }
  }
  
  static convertGallonsToLiters(gal: number){
    return gal * 3.78541;
  }
  
}
