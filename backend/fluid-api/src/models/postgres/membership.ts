import {PostgresModel} from 'ts-postgres-model';
import {CompanyScope} from '../../auth/access-control/scopes/company';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {Company} from './company';
import {User} from './user';


export class Membership extends PostgresModel<Membership> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string { return 'memberships'; }
  public defaultReadAclScope = new CompanyScope();
  public defaultWriteAclScope = new CompanyScope();

  public get columns() {
    return {
      companyId: 'companyId',
      userId: 'userId'
    };
  }

  public get readOnlyColumns() {
    return [
    ];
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
      user: 'user',
      company: 'company'
    };
  }

  public user(): User { return this.belongsTo(User, 'userId'); }
  public company(): Company { return this.belongsTo(Company, 'companyId'); }


  // ==============================
  //  Eager loading accessors
  // ==============================


  get loadedUser(): User { return this.related(Membership.relationships.user) as User; }
  get loadedCompany(): Company { return this.related(Membership.relationships.user) as Company; }


  // ==============================
  //  Column getter/setters
  // ==============================

  get companyId(): number { return this.get(this.columns.companyId); }
  set companyId(value: number){ this.set(this.columns.companyId, value); }

  get userId(): number { return this.get(this.columns.userId); }
  set userId(value: number){ this.set(this.columns.userId, value); }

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
