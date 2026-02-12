

import {IKnexObject, IUser, Scope} from 'ts-postgres-model';

export class OwnerOnlyScope extends Scope {

  public aclString = 'ownerOnly';

  public testAccess(user: IUser, object: any) {

    const userId = object.userId;
    if (userId === undefined) {
      return Promise.reject({code: 500, error: 'No userId found for object: ' + JSON.stringify(object)});
    } else if (user.id === userId) {
      return Promise.resolve(true);
    } else if (user.isAdmin()) {
      return Promise.resolve(true);
    } else {
      return Promise.resolve(false);
    }

  }


  public updateKnexQuery(user: IUser, object: IKnexObject): Promise<any> {
    object._knex = object._knex.where('userId', user.id);
    return Promise.resolve();
  }
}

