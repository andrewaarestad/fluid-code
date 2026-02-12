import {PostgresModel} from 'ts-postgres-model';
import {AdminOnlyScope} from '../../auth/access-control/scopes/admin-only';


export class FirmwareFpgaImage extends PostgresModel<FirmwareFpgaImage> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'firmware_fpga_images';
  }

  public defaultReadAclScope = new AdminOnlyScope();
  public defaultWriteAclScope = new AdminOnlyScope();

  public get columns() {
    return {
      version: 'version',
      storageKey: 'storageKey',
      md5: 'md5',
      numBytes: 'numBytes',
      name: 'name',
      notes: 'notes',
      released: 'released'
    };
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
    return {};
  }


  // ==============================
  //  Eager loading accessors
  // ==============================


  // ==============================
  //  Column getter/setters
  // ==============================

  get version(): number { return this.get(this.columns.version); }
  set version(value: number){ this.set(this.columns.version, value); }

  get storageKey(): string { return this.get(this.columns.storageKey); }
  set storageKey(value: string){ this.set(this.columns.storageKey, value); }

  get md5(): string { return this.get(this.columns.md5); }
  set md5(value: string){ this.set(this.columns.md5, value); }

  get numBytes(): number { return this.get(this.columns.numBytes); }
  set numBytes(value: number){ this.set(this.columns.numBytes, value); }

  get name(): number { return this.get(this.columns.name); }
  set name(value: number){ this.set(this.columns.name, value); }

  get notes(): number { return this.get(this.columns.notes); }
  set notes(value: number){ this.set(this.columns.notes, value); }

  get released(): boolean { return this.get(this.columns.released); }
  set released(value: boolean){ this.set(this.columns.released, value); }


  // ==============================
  //  Business Logic
  // ==============================


}
