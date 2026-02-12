import {Keygen} from 'hc-utilities';
import {PostgresModel} from 'ts-postgres-model';
import {AdminOnlyScope} from '../../auth/access-control/scopes/admin-only';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {IAuthRequest} from '../../auth/auth';
import {User} from './user';

export class ForgotPasswordToken extends PostgresModel<ForgotPasswordToken> {

  private static ExpirationDurationMs = 24 * 3600 * 1000;

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string { return 'forgot_password_tokens'; }
  public defaultReadAclScope = new OwnerOnlyScope();
  public defaultWriteAclScope = new OwnerOnlyScope();

  public get columns() {
    return {
      value: 'value',
      expirationDate: 'expirationDate',
      usedAt: 'usedAt'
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
      user: 'user'
    };
  }

  public user(): User {
    return this.belongsTo(User, 'userId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedUser(): User {
    return this.related(ForgotPasswordToken.relationships.user) as User;
  }

  // ==============================
  //  Column getter/setters
  // ==============================

  get value(): string { return this.get(this.columns.value); }
  set value(value: string){ this.set(this.columns.value, value); }

  get expirationDate(): Date { return this.get(this.columns.expirationDate); }
  set expirationDate(value: Date){ this.set(this.columns.expirationDate, value); }

  set usedAt(value: Date | null){ this.set(this.columns.usedAt, value); }
  get usedAt(): Date | null { return this.get(this.columns.usedAt); }

  // ==============================
  //  Overrides
  // ==============================


  // ==============================
  //  Queries
  // ==============================


  // ==============================
  //  Business Logic
  // ==============================


  public static generateForRequestAndUser(req: IAuthRequest, user: User): Promise<ForgotPasswordToken> {
    let token = new this({userId: user.id});
    token.resetValue(req);
    return token.saveForUser(req.user);

  }

  public resetValue(req: IAuthRequest): Promise<ForgotPasswordToken> {
    this.value = Keygen.uid(30);
    this.expirationDate = new Date(new Date().getTime() + ForgotPasswordToken.ExpirationDurationMs);
    this.usedAt = null;
    return this.saveForUser(req.user);
  }


}
