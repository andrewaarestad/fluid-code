

import {ErrorHandler, Injectable} from "@angular/core";
import {IonicErrorHandler, Platform} from "ionic-angular";
import {AuthService} from "../providers/auth-service/auth-service";
import {Md5} from 'ts-md5/dist/md5';

@Injectable()
export class FluidErrorHandler implements ErrorHandler {

  private defaultErrorHandler = new IonicErrorHandler();

  constructor(private authService: AuthService, private platform: Platform) {

  }

  handleError(err: any): void {
    // do something with the error

    console.log('Handling error: ', err);

    if ((<any>window).fabric) {

      console.log('Sending error to fabric');

      if (this.authService.currentUser && this.authService.currentUser.u) {

        (<any>window).fabric.Crashlytics.setUserIdentifier(this.authService.currentUser.u.id);
        (<any>window).fabric.Crashlytics.setUserName(this.authService.currentUser.u.firstName + ' ' + this.authService.currentUser.u.lastName);
        (<any>window).fabric.Crashlytics.setUserEmail(this.authService.currentUser.u.email);
      } else {

        (<any>window).fabric.Crashlytics.setUserIdentifier('unknown');
        (<any>window).fabric.Crashlytics.setUserName('unknown');
        (<any>window).fabric.Crashlytics.setUserEmail('unknown');
      }



      if (err) {

        (<any>window).fabric.Crashlytics.addLog('Line: ' + err.line);
        (<any>window).fabric.Crashlytics.addLog('Column: ' + err.column);
        (<any>window).fabric.Crashlytics.addLog('sourceURL: ' + err.sourceURL);
        (<any>window).fabric.Crashlytics.addLog('message: ' + err.message);
        (<any>window).fabric.Crashlytics.addLog('stack: ' + err.stack);

      } else {
        (<any>window).fabric.Crashlytics.addLog('Error was null?!');
      }



      if (this.platform.is('ios')){

        const errHash: Int32Array = Md5.hashStr(err.line + '.' + err.column + '.' + err.sourceURL, true) as Int32Array;

        console.log('err hash: ', errHash);
        console.log('sending: ' + errHash[0]);

        (<any>window).fabric.Crashlytics.recordError("Error: " + err.message, errHash[0]);
      } else if (this.platform.is('android')) {

        // (<any>window).fabric.Crashlytics.sendNonFatalCrash("Error: " + err.message, StackTrace.getSync());
        (<any>window).fabric.Crashlytics.sendNonFatalCrash("Error: " + err.message);
      } else {

        (<any>window).fabric.Crashlytics.sendNonFatalCrash("Error: " + err.message);
      }
      // (<any>window).fabric.Crashlytics.sendCrash();





      //
      //
      // (<any>window).fabric.Crashlytics.sendNonFatalCrash(err);
      // // (<any>window).fabric.Crashlytics.sendCrash();
      //
      //
      // (<any>window).fabric.Crashlytics.addLog("about to send a non fatal crash for testing!");
      // (<any>window).fabric.Crashlytics.recordError(err, -1);
      //
      // (<any>window).fabric.Answers.sendCustomEvent('JS Error', err);

    }

    this.defaultErrorHandler.handleError(err);

  }
}
