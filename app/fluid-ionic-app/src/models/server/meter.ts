


import {MeterShare} from "./meter-share";
import {Alert} from "./alert";
import {ServerObject} from "./base";
import {Goal} from "./goal";

export class Meter extends ServerObject {
  
  public meterShares: Array<MeterShare> = [];
  
  
  constructor(public particleId: string,
              public companyId: number,
              public name: string,
              public costPerGallonUSD: number,
              public error: number,
              public ultrasonicSignalStrength: number,
              public alerts: Array<Alert>,
              public goals: Array<Goal>,
              public online: boolean) {
    super();
  }
  
  // constructor(attrs: any){
  //
  //   super();
  //
  //   this.id = attrs.id;
  //   this.particleId = attrs.particleId;
  //
  //   this.meterShares = attrs.meterShares;
  //
  // }
  
}
