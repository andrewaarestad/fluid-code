import {Alert} from './alert';
import {PostgresModel} from "ts-postgres-model";
import {OwnerOnlyScope} from "../../auth/access-control/scopes/owner-only";
import {CompanyScope} from "../../auth/access-control/scopes/company";


export class AlertNotification extends PostgresModel<AlertNotification> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string { return 'alert_notifications'; }
  public defaultReadAclScope = new CompanyScope();
  public defaultWriteAclScope = new CompanyScope();

  public get columns() {
    return {
      userId: 'userId',
      alertId: 'alertId',
      alertSentAt: 'alertSentAt',
      currentValue: 'currentValue'
    };
  }


  public get readOnlyColumns() {
    return [];
  }

  // ==============================
  //  Constructor (Required)
  // ==============================

  constructor(attrs: any, options?: any){
    super(attrs, options);
  }


  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      alert: 'alert'
    };
  }

  public alert(): Alert {
    return this.belongsTo(Alert, 'alertId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================


  // ==============================
  //  Column getter/setters
  // ==============================

  get userId(): number { return this.get(this.columns.userId); }
  set userId(value: number){ this.set(this.columns.userId, value); }

  get alertId(): number { return this.get(this.columns.alertId); }
  set alertId(value: number){ this.set(this.columns.alertId, value); }

  get alertSentAt(): Date { return this.get(this.columns.alertSentAt); }
  set alertSentAt(value: Date){ this.set(this.columns.alertSentAt, value); }

  get currentValue(): number { return this.get(this.columns.currentValue); }
  set currentValue(value: number){ this.set(this.columns.currentValue, value); }


  // ==============================
  //  Overrides
  // ==============================


  // ==============================
  //  Queries
  // ==============================


  // ==============================
  //  Business Logic
  // ==============================


}
