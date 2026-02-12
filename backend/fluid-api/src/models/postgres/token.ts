

import {Keygen} from 'hc-utilities';
import {PostgresModel} from 'ts-postgres-model';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {PublicScope} from '../../auth/access-control/scopes/public';
import {IAuthRequest} from '../../auth/auth';
import {User} from './user';

export class Token extends PostgresModel<Token> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string { return 'tokens'; }
  public defaultReadAclScope = new PublicScope();
  public defaultWriteAclScope = new OwnerOnlyScope();

  public get columns() {
    return {
      value: 'value',
      userId: 'userId',
      clientId: 'clientId'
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
  }

  public static create(userId: number, clientId: number): Token {
    return new Token({
      userId,
      clientId,
      value: Keygen.uid(80)
    });
  }

  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      user: 'user',
      rfq: 'rfq'
    };
  }

  public user(): User {
    return this.belongsTo(User, 'userId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedUser(): User {
    return this.related(Token.relationships.user) as User;
  }

  // ==============================
  //  Column getter/setters
  // ==============================

  public get value(): string { return this.get(this.columns.value); }
  public set value(value: string) { this.set(this.columns.value, value); }

  public get userId(): number { return this.get(this.columns.userId); }
  public set userId(value: number) { this.set(this.columns.userId, value); }

  public get clientId(): number { return this.get(this.columns.clientId); }
  public set clientId(value: number) { this.set(this.columns.clientId, value); }

  // ==============================
  //  Business Logic
  // ==============================

  public static getUserForTokenValue(tokenValue: String): Promise<User> {
    return Token.where<Token>({value: tokenValue}).fetchIgnoringReadAcl({
      withRelated: [
        Token.relationships.user + '.' + User.relationships.admin,
        Token.relationships.user + '.' + User.relationships.memberships,
        Token.relationships.user + '.' + User.relationships.companies
      ]
    })
    .then(function(token) {
      if (token === null) {
        return Promise.reject({code: 404, error: 'Token not found: ' + tokenValue});
      } else if (token.loadedUser === undefined) {
        return Promise.reject({code: 404, error: 'Invalid token: ' + tokenValue});
      } else {
        return Promise.resolve(token.loadedUser);
      }
    });
  }


}
