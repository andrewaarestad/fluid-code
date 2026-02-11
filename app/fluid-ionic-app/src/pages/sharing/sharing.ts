import {ApplicationRef, Component, NgZone} from '@angular/core';
import {NavParams, AlertController, LoadingController} from 'ionic-angular';

import {SharingService} from '../../providers/sharing-service/sharing-service';
import {UtilityService} from '../../providers/utility-service/utility-service';
import {MeterService} from '../../providers/meter-service/meter-service';
import {Meter} from "../../models/server/meter";
import {User} from "../../models/server/user";

@Component({
  templateUrl: 'sharing.html',
  providers: [SharingService]
})
export class SharingPage {
  meter: Meter;
  viewers: Array<User> = [];
  isLoading: boolean = true;

  constructor(navParams: NavParams, private appRef: ApplicationRef, private zone: NgZone,
              private alertCtrl: AlertController, private sharingService: SharingService,
              private utilityService: UtilityService, private meterService: MeterService,
              private loadingCtrl: LoadingController) {
    this.meter = navParams.get('meter');
    this.loadViewers();
    //console.log(this.meter);
  }

  ionViewWillLeave() {
    console.log("SharingPage: ionViewWillLeave");

    this.appRef.tick();
  }

  loadViewers() {
    console.log("loadViewers(): " + this.meter.meterShares.length + " shares.");

    this.viewers = [];
    this.isLoading = true;

    // Promise.all(
    //   this.meter.meterShares.forEach(meterShare => {
    //   // console.log("Pulling user for share info: " + meterShare.userId);
    //   return this.userService.getUserById(meterShare.userId);
    // })
    // ).then(responses => {
    //   responses.forEach(response => {
    //     let userResponse = UtilityService.convertAPIResponse(response);
    //     if (userResponse.success) {
    //       this.viewers.push(userResponse.data);
    //     }

    //   });
    //   this.isLoading = false;

    // })
    // .catch(err => {
    //   console.log("Error loading shares: ", err);
    //   this.utilityService.displayToast("Error loading shares: " + err.message);
    // });

  }

  removeViewer(user: User, index: number) {
    let confirm = this.alertCtrl.create({
      title: 'Remove ' + user.firstName + "'s data access?",
      buttons: [
        {
          text: 'Cancel',
          handler: () => {
            console.log('cancel clicked');
          }
        },
        {
          text: 'Remove',
          handler: () => {
            console.log('remove clicked');
            this.submitRemoveViewer(user, index);
          }
        }
      ]
    });

    confirm.present();
  }

  private submitRemoveViewer(user: User, index: number) {

    if (this.meter.id === undefined || user.id === undefined) {
      return Promise.resolve();
    } else {

      let loading = this.loadingCtrl.create({});
      loading.present();

      this.sharingService.unshareByUserId(this.meter.id, user.id)
      .then(data => {

          let sharingResponse = UtilityService.convertAPIResponse(data);

          if (!sharingResponse.success) {
            this.utilityService.displayToast('Something went wrong revoking data access. Please try again.');
            return null;
          }


          this.meter.meterShares.splice(index, 1);
          this.meterService.reloadMeters = true;

        loading.dismiss();

          this.utilityService.displayToast('Revoked ' + user.firstName + "'s data access.");

          this.loadViewers();

      })
      .catch(err => {
        console.log("Error unsharing: ", err);

        this.utilityService.displayToast(err);
        loading.dismiss();
      });
    }

  }

  addViewer() {
    let prompt = this.alertCtrl.create({
      title: 'Add Viewer',
      message: "Enter the email address of the person with whom you want to share meter data.",
      inputs: [
        {
          name: 'email',
          placeholder: 'Email'
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Add',
          handler: data => {
            console.log('Add clicked');
            console.log(data);
            this.submitAddViewer(data.email);
          }
        }
      ]
    });

    prompt.present();
  }

  private submitAddViewer(email: string) {

    if (this.meter.id === undefined) {
      return Promise.resolve();
    } else {

      let loading = this.loadingCtrl.create({});
      loading.present();

      this.sharingService.shareByEmail(this.meter.id, email)
      .then(data => {
          let sharingResponse = UtilityService.convertAPIResponse(data);
          console.log(sharingResponse);

          if (!sharingResponse.success) {
            let errorMessage: string;
            if (sharingResponse.code == '404') {
              errorMessage = 'No user found that matches that email address. Once they create a FLUID account you can share data access.';
            } else {
              errorMessage = sharingResponse.error;
            }

            this.utilityService.displayToast(errorMessage);
            return null;
          } else {

            this.meter.meterShares.push(sharingResponse.data.meterShare);

          }

          this.utilityService.displayToast('Granted user data access.');

          this.zone.run(() => {

            this.loadViewers();
            this.meterService.reloadMeters = true;
          });

        loading.dismiss();


      })
      .catch(err => {
        console.log("Error sharing: ", err);

        this.utilityService.displayToast(err);
        loading.dismiss();
      });
    }


  }

}
