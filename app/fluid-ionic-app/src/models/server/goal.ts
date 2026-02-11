



import {ServerObject} from "./base";
import {Meter} from "./meter";
import {User} from "./user";

export class Goal extends ServerObject {
  
  
  public userId: number;
  public meterId: number;
  public name: string;
  public timePeriod: string;
  public target: number;
  public progress_percentage: number;
  public progress_lastUpdated: Date | null;
  
  
  public constructor(meter: Meter, user: User) {
    
    super();
    
    if (meter.id && user.id){
  
      this.meterId = meter.id;
      this.userId = user.id;
      this.name = "Monthly Goal";
      this.target = 6000;
      this.timePeriod = 'month';
      this.progress_percentage = 0;
      this.progress_lastUpdated = null;
      
    } else {
      throw new Error('Unable to construct a goal without valid meter and user.');
    }

  }

}
