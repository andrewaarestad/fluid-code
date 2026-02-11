



import {ServerObject} from "./base";
import {Company} from "./company";

export class User extends ServerObject {
  
  // public email: string;
  public password?: string;
  // public firstName: string;
  // public lastName: string;
  
  public phoneNumber?: string;
  public photoUrl?: string;
  public notifications_email?: boolean;
  public notifications_push?: boolean;
  
  public currency: string = '$';
  public units: string = 'Imperial';
  public timezone = 'America/Chicago';
  
  public companies: Array<Company> = [];
  
  constructor(public email: string, public firstName: string, public lastName: string, companies?: Array<Company>) {
    super();
    
    if (companies) {
      this.companies = companies;
    }
  }
  
  
  public static getActiveCompanyIdForUser(user: User | null): number | null {
    if (!user) {
      return null;
    }
    if (user.companies !== undefined){
      return user.companies[0].id as number;
    } else {
      return null;
    }
  }
  
  // ==============================
  //  Constructor
  // ==============================
  
  // constructor(attrs?: any){
  //   super(attrs);
  // }
  
  // ==============================
  //  Convenience getter/setters
  // ==============================
  
  // get displayName(): string { return this.firstName + " " + this.lastName; }
  //
  //
  // get activeCompanyId(): number | null {
  //   if (this.companies !== undefined){
  //
  //     console.log("Getting active company id: " + JSON.stringify(this.companies));
  //     return this.companies[0].id as number;
  //   } else {
  //     return null;
  //   }
  // }
  
  
}
