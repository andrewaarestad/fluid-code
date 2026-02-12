

import {IKnexObject, IUser, Scope} from 'ts-postgres-model';

export class UserOnlyScope extends Scope {

  public aclString = 'userOnly';

  public testAccess(user: IUser, object: any) {

    if (object.tableName !== 'users') {
      return Promise.reject({code: 500, error: 'userOnly access specified for table: ' + object.tableName + ', ' + object.constructor.name});
    } else if (user.id === object.id) {
      return Promise.resolve(true);
    } else if (user.isAdmin()) {
      return Promise.resolve(true);
    } else {
      return Promise.resolve(false);
    }

  }


  public updateKnexQuery(user: IUser, object: IKnexObject): Promise<any> {
    object._knex = object._knex.where('id', user.id);
    return Promise.resolve();
  }
}

