import {PostgresModel} from 'ts-postgres-model';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {PublicScope} from '../../auth/access-control/scopes/public';
import {Meter} from './meter';
import {User} from './user';

export class MeterShare extends PostgresModel<MeterShare> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'meter_shares';
  }

  public defaultReadAclScope = new PublicScope();
  public defaultWriteAclScope = new OwnerOnlyScope();

  public get columns() {
    return {
      userId: 'userId',
      meterId: 'meterId'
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
      meter: 'meter',
      user: 'user'
    };
  }

  public meter(): Meter {
    return this.belongsTo(Meter, this.columns.meterId);
  }

  public user(): User {
    return this.belongsTo(User, this.columns.userId);
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedMeter(): Meter { return this.related(MeterShare.relationships.meter) as Meter; }
  get loadedUser(): User { return this.related(MeterShare.relationships.user) as User; }

  // ==============================
  //  Column getter/setters
  // ==============================

  get meterId(): number { return this.get(this.columns.meterId); }
  set meterId(value: number){ this.set(this.columns.meterId, value); }

  get userId(): number { return this.get(this.columns.userId); }
  set userId(value: number){ this.set(this.columns.userId, value); }

  // ==============================
  //  Business Logic
  // ==============================


}
