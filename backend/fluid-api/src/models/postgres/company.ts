import {Collection} from 'bookshelf';
import {PostgresModel} from 'ts-postgres-model';
import {AdminOnlyScope} from '../../auth/access-control/scopes/admin-only';
import {CompanyScope} from '../../auth/access-control/scopes/company';
import {PublicScope} from '../../auth/access-control/scopes/public';
import {Membership} from './membership';
import {Meter} from './meter';
import {User} from './user';


export class Company extends PostgresModel<Company> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string { return 'companies'; }
  public defaultReadAclScope = new CompanyScope();
  public defaultWriteAclScope = new CompanyScope();

  public get columns() {
    return {
      userId: 'userId',
      name: 'name'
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
      memberships: 'memberships',
      owner: 'owner',
      meters: 'meters'
    };
  }

  public memberships(): Collection<Membership> {
    return this.hasMany(Membership, 'companyId');
  }

  public owner(): User {
    return this.belongsTo(User, 'userId');
  }

  public meters(): Collection<Meter> {
    return this.hasMany(Meter, 'companyId');
  }


  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedMemberships(): Collection<Membership> {
    if (this.related('memberships')){
      return this.related('memberships') as Collection<Membership>;
    } else {
      return new Collection<Membership>();
    }
  }

  get loadedMeters(): Collection<Meter> {
    return this.related('meters') as Collection<Meter>;
  }

  get loadedOwner(): User {
    return this.related('owner') as User;
  }

  // ==============================
  //  Column getter/setters
  // ==============================

  get userId(): number { return this.get(this.columns.userId); }
  set userId(value: number){ this.set(this.columns.userId, value); }

  get name(): string { return this.get(this.columns.name); }
  set name(value: string) { this.set(this.columns.name, value); }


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
