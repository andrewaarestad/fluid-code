import {PostgresModel} from 'ts-postgres-model';
import {AdminOnlyScope} from '../../auth/access-control/scopes/admin-only';
import {User} from './user';


export class Admin extends PostgresModel<Admin> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string { return 'admins'; }
  public defaultReadAclScope = new AdminOnlyScope();
  public defaultWriteAclScope = new AdminOnlyScope();

  public get columns() {
    return {
      userId: 'userId'
    };
  }

  public get readOnlyColumns() {
    return [
      'userId'
    ];
  }

  // ==============================
  //  Constructor
  // ==============================

  constructor(attrs: any, options?: any){
    super(attrs, options);
  }


  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      user: 'user'
    };
  }

  public user(): User {
    return this.belongsTo(User, 'userId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================


  // ==============================
  //  Column getter/setters
  // ==============================

  get userId(): number { return this.get(this.columns.userId); }
  set userId(value: number) { this.set(this.columns.userId, value); }


  // ==============================
  //  Business Logic
  // ==============================


}
