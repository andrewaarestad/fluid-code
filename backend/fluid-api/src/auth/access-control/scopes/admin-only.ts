

import {IKnexObject, IUser, Scope} from 'ts-postgres-model';

export class AdminOnlyScope extends Scope {

  public aclString = 'adminOnly';

  public testAccess(user: IUser, object: any) {

    if (user.isAdmin()) {
      return Promise.resolve(true);
    } else {
      return Promise.resolve(false);
    }
  }


  public updateKnexQuery(user: IUser, object: IKnexObject): Promise<any> {
    return user.isAdmin() ? Promise.resolve() : Promise.reject({code: 403, error: 'Unauthorized.'});
  }
}

