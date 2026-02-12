import {User} from "./user";
import {PostgresModel} from "ts-postgres-model";
import {OwnerOnlyScope} from "../../auth/access-control/scopes/owner-only";


export class TaskExecution extends PostgresModel<TaskExecution> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return "task_executions";
  }

  public defaultReadAclScope = new OwnerOnlyScope();
  public defaultWriteAclScope = new OwnerOnlyScope();

  public get columns() {
    return {
      type: 'type',
      startTimestamp: 'startTimestamp',
      finishTimestamp: 'finishTimestamp',
      durationMs: 'durationMs',
      kueId: 'kueId',
      error: 'error',
      stack: 'stack'
    }
  }

  public get readOnlyColumns() {
    return []
  }

  // ==============================
  //  Constructor
  // ==============================

  constructor(attrs: any, options?: any) {
    super(attrs, options);
  }


  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      user: "user"
    }
  }

  user(): User {
    return this.belongsTo(User, 'userId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================


  // ==============================
  //  Column getter/setters
  // ==============================

  get type(): string { return this.get(this.columns.type); }
  set type(value: string){ this.set(this.columns.type, value); }

  get startTimestamp(): number { return this.get(this.columns.startTimestamp); }
  set startTimestamp(value: number){ this.set(this.columns.startTimestamp, value); }

  get finishTimestamp(): number { return this.get(this.columns.finishTimestamp); }
  set finishTimestamp(value: number){ this.set(this.columns.finishTimestamp, value); }

  get durationMs(): number { return this.get(this.columns.durationMs); }
  set durationMs(value: number){ this.set(this.columns.durationMs, value); }

  get kueId(): number { return this.get(this.columns.kueId); }
  set kueId(value: number){ this.set(this.columns.kueId, value); }

  get error(): string { return this.get(this.columns.error); }
  set error(value: string){ this.set(this.columns.error, value); }

  get stack(): string { return this.get(this.columns.stack); }
  set stack(value: string){ this.set(this.columns.stack, value); }

  // ==============================
  //  Business Logic
  // ==============================


}