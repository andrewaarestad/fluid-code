
import {Meter} from "./meter";
import {PostgresModel} from "ts-postgres-model";
import {CompanyScope} from "../../auth/access-control/scopes/company";
import {AdminOnlyScope} from "../../auth/access-control/scopes/admin-only";


export class Event extends PostgresModel<Event> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'events';
  }

  public defaultReadAclScope = new AdminOnlyScope();
  public defaultWriteAclScope = new AdminOnlyScope();

  public get columns() {
    return {
      meterId: 'meterId',
      type: 'type',
      summary: 'summary',
      payload: 'payload'
    };
  }

  get readOnlyColumns(): Array<string> {
    return [];
  }

  // ==============================
  //  Constructor (Required)
  // ==============================

  constructor(attrs: any, options?: any) {
    super(attrs, options);
  }

  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      meter: 'meter'
    };
  }
  //
  meter(): Meter { return this.belongsTo(Meter, 'meterId'); }


  // ==============================
  //  Eager loading accessors
  // ==============================

  //
  get loadedMeter(): Meter { return this.related(Event.relationships.meter) as Meter; }
  // get loadedCompany(): Company { return this.related(Membership.relationships.user) as Company; }


  // ==============================
  //  Column getter/setters
  // ==============================


  get meterId(): number { return this.get(this.columns.meterId); }
  set meterId(value: number) { this.set(this.columns.meterId, value); }

  get type(): string { return this.get(this.columns.type); }
  set type(value: string) { this.set(this.columns.type, value); }

  get summary(): string { return this.get(this.columns.summary); }
  set summary(value: string) { this.set(this.columns.summary, value); }

  get payload(): string { return this.get(this.columns.payload); }
  set payload(value: string) { this.set(this.columns.payload, value); }




}
