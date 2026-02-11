
import {Globalization} from '@ionic-native/globalization/ngx';

import {Component} from '@angular/core';
import {NavParams} from 'ionic-angular';
import {Validators, FormBuilder, FormGroup} from '@angular/forms';
// import * as moment from 'moment-timezone';
import * as _ from 'lodash';

import {User} from "../../models/server/user";

@Component({
  templateUrl: 'profile-edit.html',
})
export class ProfileEditPage {
  ctrl: ProfileEditPage = this;
  profile: User;
  edit: FormGroup;
  timezones: string[] = [
    "Europe/Amsterdam",
    "Europe/Belfast",
    "Europe/Belgrade",
    "Europe/Berlin",
    "Europe/Brussels",
    "Europe/Copenhagen",
    "Europe/Dublin",
    "Europe/London",
    "Europe/Luxembourg",
    "Europe/Madrid",
    "Europe/Paris",
    "Europe/Rome",
    "Europe/Stockholm",
    "Europe/Vienna",
    "Europe/Zurich",
    "US/Alaska",
    "US/Central",
    "US/Eastern",
    "US/Mountain",
    "US/Pacific",
    "US/Hawaii",];

  constructor(navParams: NavParams,
              private formBuilder: FormBuilder,
              public globalization: Globalization) {
    this.profile = navParams.get('profile');

    if (!this.profile.timezone) {
      const defaultTimezone = 'America/Chicago' // moment.tz.guess();
      if (defaultTimezone) {
        this.profile.timezone = defaultTimezone;
      }
      const defaultTimezoneAlreadyInList = _.find(this.timezones, (zone) => { return zone === defaultTimezone });
      if (!defaultTimezoneAlreadyInList) {
        this.timezones.push(defaultTimezone);
        this.timezones = _.sortBy(this.timezones);
      }
    }

    this.edit = this.formBuilder.group({
      firstName: [this.profile.firstName, Validators.required],
      lastName: [this.profile.lastName, Validators.required],
      email: [this.profile.email, Validators.required],
      units: [this.profile.units],
      timezone: [this.profile.timezone],
      currency: [this.profile.currency]
    });
  }

  submitProfileUpdates() {
    console.log('SUBMITTING PROFILE UPDATES');
    // TODO: implement
  }

}
