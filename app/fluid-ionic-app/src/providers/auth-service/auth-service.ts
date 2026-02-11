import {Injectable} from '@angular/core';
import {Http, Headers, RequestOptions} from '@angular/http';
import 'rxjs/add/operator/map';
// import {Subject} from 'rxjs/Subject';
// import {Subscription} from 'rxjs/Subscription';

import {SettingsService} from '../settings-service/settings-service';
import {User} from "../../models/server/user";
import {LoginData} from "../../models/client/login-data";
import {Subject, Subscription} from "rxjs";
import {HttpClient, HttpHeaders} from "@angular/common/http";

@Injectable()
export class AuthService {
  
  public currentUser?: {
    u: User,
    token: string
  };

  public currentUserSource = new Subject<any>();

  // Observable string streams
  public currentUserAnnounced$ = this.currentUserSource.asObservable();

  private subscription: Subscription;

  constructor(public http: HttpClient, public settingsService: SettingsService) {
    this.subscription = this.currentUserAnnounced$.subscribe(
      user => {
        this.currentUser = user;
        if (this.currentUser) {
          this.currentUser.u.timezone = 'America/Chicago';
          this.currentUser.u.units = 'Metric';
          this.currentUser.u.currency = '£';
        }
      }
    );
    console.log(this.subscription);

    if (!this.isLoggedIn()) {
      this.checkForStoredUserDetails();
    }
  }

  public logout() {
    // console.log("AuthService.logout()");
    this.updateUser(null);
    window.localStorage.removeItem('Token');
    window.localStorage.removeItem('User');
  }

  public isLoggedIn(): boolean {
    // console.log("AuthService.isLoggedIn()");
    return !!this.currentUser;
  }

  // If the user has logged in previously, we let them into the app immediately
  // However, we should still grab their most recent profile data in case they
  // updated it on another device or elsewhere
  public updateUserDataInBackground(userId: number | undefined) {
    // console.log("AuthService.udpateUserDataInBackground()");
    if (userId === undefined){
      return;
    }
    this.getUserById(userId)
    .then((userResponse: any) => {

        // console.log("userResponse: " + data._body);

        // let userResponse = JSON.parse(data._body);

        if (!userResponse.success) {
          return;
        }

        let userData = userResponse.data;


        this.updateCurrentUserData(userData);
      AuthService.saveUserDataInLocalStorage(userData);
      }
    );
  }

  public login(loginData: LoginData) {
    console.log("AuthService.login()");
    // Need to add the API_CLIENT_KEY to object
    loginData.clientKey = this.settingsService.getAPIClientKey();

    let link = this.settingsService.getAPIEndpoint() + 'login';
    let data = JSON.stringify(loginData);
    console.log("Stringify loginData: " + data);
    let options = this.getAPIHeaders(false);

    return new Promise(resolve => {

      this.http.post(link, data, options)
      .subscribe(data => {
        // console.log("Login complete");
        resolve(data);
      }, error => {
        console.log("Login error: " + JSON.stringify(error));
        resolve(error);
      });

    });
  }

  public setLogin(user: User, token: string) {


    if ((<any>window).fabric){
      (<any>window).fabric.Crashlytics.setUserName(user.firstName + " " + user.lastName);
      (<any>window).fabric.Crashlytics.setUserEmail(user.email);
    }

    // console.log("setLogin: " + user + ", " + token);
    this.updateUser({u: user, token: token});
    AuthService.saveAuthTokenInLocalStorage(token);
    AuthService.saveUserDataInLocalStorage(user);
  }

  public getAPIHeaders(needsAuthorization: boolean) {
    // console.log("AuthService.getAPIHeaders()");
    let headers;

    if (needsAuthorization) {
      headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': this.getAuthHeader() || 'none'
      });
    } else {
      headers = new HttpHeaders({
        'Content-Type': 'application/json'
      });
    }

    return {headers: headers};
  }



  // If we want to update the current user data without updating the user token
  private updateCurrentUserData(user: User) {
    // console.log("AuthService.updateCurrentUserData()");
    this.updateUser({
      u: user,
      token: this.currentUser ? this.currentUser.token : null
    });
  }

  private static saveAuthTokenInLocalStorage(token: string) {
    window.localStorage.setItem('Token', token);
  }

  private static saveUserDataInLocalStorage(user: User) {
    window.localStorage.setItem('User', JSON.stringify(user));
  }


  private getAuthHeader() {
    if (this.isLoggedIn() && this.currentUser) {
      return 'Bearer ' + this.currentUser.token;
    }

    return null;
  }

  private updateUser(user: any) {
    this.currentUserSource.next(user);
  }

  private checkForStoredUserDetails() {
    // console.log("AuthService.checkForStoredUserDetails()");
    let token: string | null = window.localStorage.getItem('Token');
    let user: any = window.localStorage.getItem('User');

    if (token && user) {
      // console.log("Parsing user: " + user);
      let parsedUser: any;
      try {

        parsedUser = JSON.parse(user);

        this.setLogin(parsedUser, token);
        this.updateUserDataInBackground(parsedUser.id);
        return true;
      } catch (err) {

        window.localStorage.removeItem('User');
        return false;
      }
    } else {
      return false;
    }
  }

  // We have our own copy of getUserById so the rest of the app can use UserService
  // but we don't have to create a circular dependency for AuthService internal usage
  private getUserById(userId: number) {
    let link = this.settingsService.getAPIEndpoint() + 'users/' + userId;
    let options = this.getAPIHeaders(true);

    return new Promise(resolve => {

      this.http.get(link, options)
      .subscribe(data => {
        resolve(data);
      }, error => {
        resolve(error);
      });
    });
  }
}
