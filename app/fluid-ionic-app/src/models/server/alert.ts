import {User} from "./user";
import {Meter} from "./meter";
import {ServerObject} from "./base";

export class Alert extends ServerObject {
  
  public userId: number;
  public meterId: number;
  
  public name: string;
  public enabled: boolean;
  
  
  
  
  
  public flowRateTrigger_minimumRate: number | null;
  public triggerAfterXSeconds: number;
  public notifyEmails: string[];
  public notifyEveryXSeconds: number;
  public triggerState: string;
  public stateTransitionedAt_idle: Date | null;
  public stateTransitionedAt_overThreshold: Date | null;
  public stateTransitionedAt_triggered: Date | null;
  
  public temperatureTrigger_targetTemperature: number | null;
  public notifyIfAbove: boolean;
  
  
  
  public constructor(user: User, meter: Meter) {
    
    super();
    
    if (meter.id && user.id){
      this.userId = user.id;
      this.meterId = meter.id;
      this.name = "New Flow Rate Alert";
      this.flowRateTrigger_minimumRate = 2.2;
      this.notifyEveryXSeconds = 3600;
      this.triggerAfterXSeconds = 600;
      this.notifyEmails = [user.email];
      this.triggerState = "idle";
      this.enabled = true;
      
      this.stateTransitionedAt_idle = null;
      this.stateTransitionedAt_overThreshold = null;
      this.stateTransitionedAt_triggered = null;
      this.temperatureTrigger_targetTemperature = null;
      this.notifyIfAbove = true;
  
    } else {
      throw new Error('Unable to create alert without valid meter and user.');
    }

  }

}
