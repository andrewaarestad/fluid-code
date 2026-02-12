import {Request, Response} from 'express';

import {ParsedAsJson} from 'body-parser';
import {IAuthRequest} from '../../../../auth/auth';
import {Membership} from '../../../../models/postgres/membership';

import {Collection} from 'bookshelf';
import {Controller} from 'ts-express-controller';
import {ParticleInterface} from '../../../../interfaces/particle';
import {Company} from '../../../../models/postgres/company';
import {IGoalProgress} from '../../../../models/postgres/goal';
import {Meter} from '../../../../models/postgres/meter';
import {MeterShare} from '../../../../models/postgres/meter-shares';


export class GetDashboardRoute extends Controller {
  constructor() {super();}
  protected handleRequest(params: any, req: Request & IAuthRequest & ParsedAsJson, res: Response): Promise<any> {


    return loadMeterIdsForRequest(req)
    .then(meterIds => {
      return Promise.all(meterIds.map(meterId => {
        return Meter.fetchMeterJsonWithDefaultQueries(req, meterId, true);
      }));
    })
    .then(meters => {
      return Promise.resolve({
        meters
      });
    });


  }
}

function loadMeterIdsForRequest(req: IAuthRequest): Promise<Array<number>> {
  if (req.user.isAdmin()) {
    // return loadAdminMeterIds();
    return loadRequestingUserMeterIds(req);
  } else {
    return loadRequestingUserMeterIds(req);
  }
}

function loadRequestingUserMeterIds(req: IAuthRequest): Promise<Array<number>> {

  let shares: Collection<MeterShare>;
  let companyIds: Array<number> = [];

  req.user.loadedMemberships.forEach((membership: Membership) => {
    companyIds.push(membership.loadedCompany.id);
  });

  req.user.loadedCompanies.forEach((company: Company) => {
    companyIds.push(company.id);
  });

  return MeterShare.where<MeterShare>({userId: req.user.id}).fetchAllForUser(req.user)
  .then(s => {
    shares = s;
    return new Meter().query(qb => {
      qb.whereIn('companyId', companyIds);
    }).fetchAllIgnoringReadAcl();
  })
  .then(companyMeters => {
    const dashboardMeterIds = shares.map(share => share.meterId).concat(companyMeters.map(meter => meter.id));
    return Promise.resolve(dashboardMeterIds);
  });
}

function loadAdminMeterIds(): Promise<Array<number>> {
  return Meter.where<Meter>({}).fetchAllIgnoringReadAcl()
  .then(meters => {
    return Promise.resolve(meters.map(meter => meter.id));
  });
}
