import Bcrypt = require('bcrypt');
import {Collection} from 'bookshelf';
import {Keygen} from 'hc-utilities';
import {PostgresModel} from 'ts-postgres-model';
import {IUserRequest} from '../../auth/IUserRequest';
import {UserOnlyScope} from '../../auth/access-control/scopes/user-only';
import {Admin} from './admin';
import {Company} from './company';
import {ForgotPasswordToken} from './forgot-password-token';
import {Membership} from './membership';
import {MeterShare} from './meter-share';
import {Token} from './token';

export interface IBootstrappedUser {
  user: User,
  password: string
}

export class User extends PostgresModel<User> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string { return 'users'; }
  public defaultReadAclScope = new UserOnlyScope();
  public defaultWriteAclScope = new UserOnlyScope();

  public get columns() {
    return {
      email: 'email',
      password: 'password',
      apiKey: 'apiKey',
      firstName: 'firstName',
      lastName: 'lastName',
      phoneNumber: 'phoneNumber',
      photoUrl: 'photoUrl',
      notifications_email: 'notifications_email',
      notifications_push: 'notifications_push'
    };
  }

  public get readOnlyColumns() {
    return [];
  }

  // ==============================
  //  Constructor
  // ==============================

  constructor(attrs: any, options?: any){
    super(attrs, options);

    // Detect if the password was set through the attrs object, if so we need to pass it into the setter so it gets hashed
    if (attrs && attrs.password){
      this.password = attrs.password;
    }
  }

  public static create(params?: any): User {
    const user = new User(params);

    user.apiKey = Keygen.uid(40);

    return user;
  }

  public static createForBootstrap(req: IUserRequest): Promise<IBootstrappedUser> {
    if (process.env.ALLOW_BOOTSTRAP !== 'true'){
      return Promise.reject({code: 403, message: new Error('Bootstrap not allowed.')});
    } else {
      const password = Keygen.uid(40);
      return User.where<User>({email: process.env.ADMIN_EMAIL}).fetchIgnoringReadAcl()
      .then(existingUser => {
        if (existingUser !== null){
          return Promise.reject({code: 403, error: new Error('Database has already been bootstrapped.')});
        } else {
          const user = User.create({
            email: process.env.ADMIN_EMAIL,
            password
          });
          req.user = user;
          return user.saveForUser(req.user);
        }
      })
      .then(user =>{
        return Promise.resolve({
          user,
          password
        });
      });
    }
  }


  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      tokens: 'tokens',
      admin: 'admin',
      memberships: 'memberships',
      companies: 'companies',
      forgotPasswordTokens: 'forgotPasswordTokens',
      meterShares: 'meterShares'
    };
  }

  public tokens(): Collection<Token> {
    return this.hasMany(Token, 'userId');
  }

  public admin(): Admin {
    return this.hasOne(Admin, 'userId');
  }

  public memberships(): Collection<Membership> {
    return this.hasMany(Membership, 'userId');
  }

  public companies(): Collection<Company> {
    return this.hasMany(Company, 'userId');
  }

  public forgotPasswordTokens(): Collection<ForgotPasswordToken> {
    return this.hasMany(ForgotPasswordToken, 'userId');
  }

  public meterShares(): Collection<MeterShare> {
    return this.hasMany(MeterShare, 'userId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedForgotPasswordTokens(): Collection<ForgotPasswordToken> { return (this.related(User.relationships.forgotPasswordTokens) || []) as Collection<ForgotPasswordToken>; }
  get loadedCompanies(): Collection<Company> { return (this.related(User.relationships.companies) || []) as Collection<Company>; }
  get loadedMemberships(): Collection<Membership> { return (this.related(User.relationships.memberships) || []) as Collection<Membership>; }
  get loadedAdmin(): Admin { return this.related(User.relationships.admin) as Admin; }
  get loadedTokens(): Collection<Token> { return (this.related(User.relationships.tokens) || []) as Collection<Token>; }
  get loadedMeterShares(): Collection<MeterShare> { return this.related(User.relationships.meterShares) as Collection<MeterShare>; }

  // ==============================
  //  Column getter/setters
  // ==============================

  public get email(): string { return this.get(this.columns.email); }
  public set email(value: string) { this.set(this.columns.email, value); }

  get password(): string { return this.get(this.columns.password); }
  set password(value: string) { this.set(this.columns.password, Keygen.hashSaltPassword(value)); }

  public get apiKey(): string { return this.get(this.columns.apiKey); }
  public set apiKey(value: string) { this.set(this.columns.apiKey, value); }

  public get firstName(): string { return this.get(this.columns.firstName); }
  public set firstName(value: string) { this.set(this.columns.firstName, value); }

  public get lastName(): string { return this.get(this.columns.lastName); }
  public set lastName(value: string) { this.set(this.columns.lastName, value); }

  public get phoneNumber(): string { return this.get(this.columns.phoneNumber); }
  public set phoneNumber(value: string) { this.set(this.columns.phoneNumber, value); }

  public get photoUrl(): string { return this.get(this.columns.photoUrl); }
  public set photoUrl(value: string) { this.set(this.columns.photoUrl, value); }

  public get notifications_email(): string { return this.get(this.columns.notifications_email); }
  public set notifications_email(value: string) { this.set(this.columns.notifications_email, value); }

  public get notifications_push(): string { return this.get(this.columns.notifications_push); }
  public set notifications_push(value: string) { this.set(this.columns.notifications_push, value); }

  // ==============================
  //  Convenience getter/setters
  // ==============================

  get displayName(): string { return this.firstName + ' ' + this.lastName; }

  // ==============================
  //  Overrides
  // ==============================

  public toJSON(){
    const json = super.toJSON();
    delete json.password;
    delete json.admin;
    delete json.apiKey;
    json.isAdmin = this.isAdmin();
    return json;
  }

  public toPublicJSON(){
    const json = this.toJSON();
    delete json.apiKey;
    delete json.phoneNumber;
    delete json.notifications_email;
    delete json.notifications_push;
    return json;
  }

  public willBeUpdated(newParams: any): Promise<any> {
    if (newParams.password === undefined) {
      return Promise.resolve(newParams);
    } else {
      return Bcrypt.genSalt(10)
      .then(salt => {
        return Bcrypt.hash(newParams.password, salt);
      })
      .then(hash => {
        newParams.password = hash;
        return Promise.resolve(newParams);
      });
    }
  }

  // ==============================
  //  Queries
  // ==============================

  public static defaultFetchForQuery(query: any, req?: IUserRequest, ignoreReadAcl?: boolean): Promise<User> {
    const related = [
      User.relationships.admin,
      User.relationships.memberships + '.' + Membership.relationships.company,
      User.relationships.companies
    ];
    //console.log('Loading user with query/related: ' + JSON.stringify(query) + ' - ' + JSON.stringify(related));
    if (ignoreReadAcl){
      return User.where<User>(query).fetchIgnoringReadAcl({
        withRelated: related
      });
    } else if (req) {
      return User.where<User>(query).fetchForUser(req.user, {
        withRelated: related
      });
    } else {
      return Promise.reject({code: 500, error: 'no req'});
    }
  }

  // ==============================
  //  Business Logic
  // ==============================


  public isAdmin(): boolean {
    return this.loadedAdmin.id !== undefined;
  }

  public getVisibleCompanyIds(): Array<number> {
    let companyIds: Array<number> = [];
    this.loadedCompanies.forEach(company => {
      companyIds.push(company.id);
    });
    this.loadedMemberships.forEach(membership => {
      companyIds.push(membership.companyId);
    });
    return companyIds;
  }

  public verifyPassword(test: string): Promise<boolean> {
    return Bcrypt.compare(test, this.password);
  }


}
