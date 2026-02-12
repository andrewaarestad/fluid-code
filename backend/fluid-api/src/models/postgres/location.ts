
import {PostgresModel} from 'ts-postgres-model';
import {CompanyScope} from '../../auth/access-control/scopes/company';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {User} from './user';


export class Location extends PostgresModel<Location> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'locations';
  }

  public defaultReadAclScope = new CompanyScope();
  public defaultWriteAclScope = new CompanyScope();

  public get columns() {
    return {
      name: 'name',
      companyId: 'companyId'
    };
  }

  public get readOnlyColumns() {
    return [];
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


  get name(): number { return this.get(this.columns.name); }
  set name(value: number){ this.set(this.columns.name, value); }

  get companyId(): number { return this.get(this.columns.companyId); }
  set companyId(value: number){ this.set(this.columns.companyId, value); }

  // ==============================
  //  Business Logic
  // ==============================


}
