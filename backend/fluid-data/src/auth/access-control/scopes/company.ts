

import {IKnexObject, Scope} from 'ts-postgres-model';
import {User} from '../../../models/database/user';

export class CompanyScope extends Scope {

  public aclString = 'company';

  public testAccess(user: User, object: any) {

    const allowedCompanyIds = user.getVisibleCompanyIds();
    let companyId = object.companyId;

    if (companyId && typeof companyId === 'string'){
      companyId = parseInt(companyId);
    }

    if (object.tableName === 'companies') {
      companyId = object.id;
    }
    if (companyId === null || companyId === undefined) {
      return Promise.reject({code: 500, error: new Error('Company access used for object without companyId: ' + object.tableName)});
    } else {
      if (allowedCompanyIds.indexOf(companyId) !== -1) {
        return Promise.resolve(true);
      } else if (user.isAdmin()) {
        return Promise.resolve(true);
      } else {
        console.log('Failed to verify company access for companyId: ' + companyId + ' for user\'s allowed company IDs: ' + JSON.stringify(allowedCompanyIds));
        return Promise.resolve(false);
      }
    }

  }


  public updateKnexQuery(user: User, object: IKnexObject): Promise<any> {
    object._knex = object._knex.whereIn('companyId', user.getVisibleCompanyIds());
    return Promise.resolve();
  }
}

