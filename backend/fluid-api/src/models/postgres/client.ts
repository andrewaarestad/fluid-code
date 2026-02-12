import {Keygen} from 'hc-utilities';
import {PostgresModel} from 'ts-postgres-model';
import {AdminOnlyScope} from '../../auth/access-control/scopes/admin-only';
import {CompanyScope} from '../../auth/access-control/scopes/company';
import {PublicScope} from '../../auth/access-control/scopes/public';
import {IAuthRequest} from '../../auth/auth';


export class Client extends PostgresModel<Client> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'clients';
  }

  public defaultReadAclScope = new PublicScope();
  public defaultWriteAclScope = new AdminOnlyScope();

  public get columns() {
    return {
      name: 'name',
      key: 'key',
      secret: 'secret',
      enabled: 'enabled',
      type: 'type'
    };
  }

  public get readOnlyColumns() {
    return [];
  }

  public static get types() {
    return {
      mobileIos: 'mobileIos',
      mobileAndroid: 'mobileAndroid',
      web: 'web',
      webhook: 'webhook',
      userRestApi: 'userRestApi',
      postman: 'postman'
    };
  }

  // ==============================
  //  Constructor (Required)
  // ==============================

  constructor(attrs: any, options?: any) {
    super(attrs, options);
  }

  public static createForType(type: string): Client {
    return new Client({
      key: Keygen.uid(80),
      secret: Keygen.uid(80),
      enabled: true,
      name: type,
      type
    });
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
  //
  // user(): User { return this.belongsTo(User, 'userId'); }
  // company(): Company { return this.belongsTo(Company, 'companyId'); }


  // ==============================
  //  Eager loading accessors
  // ==============================

  //
  // get loadedUser(): User { return this.related(Membership.relationships.user) as User; }
  // get loadedCompany(): Company { return this.related(Membership.relationships.user) as Company; }


  // ==============================
  //  Column getter/setters
  // ==============================


  get name(): string { return this.get(this.columns.name); }
  set name(value: string) { this.set(this.columns.name, value); }

  get key(): string { return this.get(this.columns.key); }
  set key(value: string) { this.set(this.columns.key, value); }

  get secret(): string { return this.get(this.columns.secret); }
  set secret(value: string) { this.set(this.columns.secret, value); }

  get enabled(): boolean { return this.get(this.columns.enabled); }
  set enabled(value: boolean) { this.set(this.columns.enabled, value); }

  get type(): string { return this.get(this.columns.type); }
  set type(value: string) { this.set(this.columns.type, value); }


  // ==============================
  //  Overrides
  // ==============================


  // ==============================
  //  Queries
  // ==============================


  // ==============================
  //  Business Logic
  // ==============================

  public static bootstrap(req: IAuthRequest): Promise<any> {
    return Promise.all(Object.values(Client.types).map(clientType => {
      return Client.createForType(clientType).saveForUser(req.user);
    }))
    .then(createdClients => {
      const clients: any = {};
      createdClients.forEach(client => {
        clients[client.type] = client;
      });
      return Promise.resolve(clients);
    });
  }

}
