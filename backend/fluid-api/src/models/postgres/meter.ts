import {Collection} from 'bookshelf';
import {PostgresModel} from 'ts-postgres-model';
import {CompanyScope} from '../../auth/access-control/scopes/company';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {IAuthRequest} from '../../auth/auth';
import {ParticleInterface} from '../../interfaces/particle';
import {Alert} from './alert';
import {Company} from './company';
import {Goal, IGoalProgress} from './goal';
import {Location} from './location';
import {MeterShare} from './meter-shares';

export interface IMeterFetch {
  meter: Meter,
  timings: {
    meterFetch: number,
    particleInfo: number,
    goalFetch: number
  }
}

export class Meter extends PostgresModel<Meter> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'meters';
  }

  public defaultReadAclScope = new CompanyScope();
  public defaultWriteAclScope = new CompanyScope();

  public get columns() {
    return {
      companyId: 'companyId',
      locationId: 'locationId',
      name: 'name',
      particleId: 'particleId',
      lastSeenOnline: 'lastSeenOnline',
      ultrasonicSignalStrength: 'ultrasonicSignalStrength',
      error: 'error',
      costPerGallonUSD: 'costPerGallonUSD'
    };
  }

  public get readOnlyColumns() {
    return [];
  }

  // ==============================
  //  Constructor
  // ==============================

  constructor(attrs?: any, options?: any) {
    super(attrs, options);
  }


  // ==============================
  //  Relationships
  // ==============================

  static get relationships() {
    return {
      company: 'company',
      location: 'location',
      alerts: 'alerts',
      goals: 'goals',
      meterShares: 'meterShares'
    };
  }

  public company(): Company {
    return this.belongsTo(Company, this.columns.companyId);
  }

  public location(): Location {
    return this.belongsTo(Location, this.columns.locationId);
  }

  public alerts(): Collection<Alert> {
    return this.hasMany(Alert, 'meterId');
  }

  public goals(): Collection<Goal> {
    return this.hasMany(Goal, 'meterId');
  }

  public meterShares(): Collection<MeterShare> {
    return this.hasMany(MeterShare, 'meterId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedCompany(): Company { return this.related(Meter.relationships.company) as Company; }
  get loadedLocation(): Location { return this.related(Meter.relationships.location) as Location; }
  get loadedAlerts(): Collection<Alert> { return this.related(Meter.relationships.alerts) as Collection<Alert>; }
  get loadedGoals(): Collection<Goal> { return this.related(Meter.relationships.goals) as Collection<Goal>; }
  get loadedMeterShares(): Collection<MeterShare> { return this.related(Meter.relationships.meterShares) as Collection<MeterShare>; }

  // ==============================
  //  Column getter/setters
  // ==============================

  get companyId(): number | null { return this.get(this.columns.companyId); }
  set companyId(value: number | null){ this.set(this.columns.companyId, value); }

  get locationId(): number { return this.get(this.columns.locationId); }
  set locationId(value: number){ this.set(this.columns.locationId, value); }

  get name(): string { return this.get(this.columns.name); }
  set name(value: string){ this.set(this.columns.name, value); }

  get particleId(): string { return this.get(this.columns.particleId); }
  set particleId(value: string){ this.set(this.columns.particleId, value); }

  get lastSeenOnline(): Date { return this.get(this.columns.lastSeenOnline); }
  set lastSeenOnline(value: Date){ this.set(this.columns.lastSeenOnline, value); }

  get ultrasonicSignalStrength(): number { return this.get(this.columns.ultrasonicSignalStrength); }
  set ultrasonicSignalStrength(value: number){ this.set(this.columns.ultrasonicSignalStrength, value); }

  get error(): number { return this.get(this.columns.error); }
  set error(value: number){ this.set(this.columns.error, value); }

  get costPerGallonUSD(): number { return this.get(this.columns.costPerGallonUSD); }
  set costPerGallonUSD(value: number){ this.set(this.columns.costPerGallonUSD, value); }

  // ==============================
  //  Business Logic
  // ==============================

  public static fetchMeterJsonWithDefaultQueries(req: IAuthRequest, meterId: number, overrideReadAcl?: boolean): Promise<any> {
    let meter: Meter;
    let deviceInfo: any;

    const relations = {withRelated: [
        Meter.relationships.location,
        Meter.relationships.alerts,
        Meter.relationships.goals,
        Meter.relationships.meterShares,
        Meter.relationships.company + '.' + Company.relationships.owner
      ]};

    let timestamps = {
      meterFetch: 0,
      particleInfo: 0,
      goalFetch: 0
    };

    const startTime = new Date().getTime();

    return Promise.resolve()
    .then(() => {
      if (overrideReadAcl) {
        return Meter.where<Meter>({id: meterId}).fetchIgnoringReadAcl(relations);
      } else {
        return Meter.where<Meter>({id: meterId}).fetchForUser(req.user, relations);
      }
    })
    .then((m: Meter) => {
      meter = m;

      timestamps.meterFetch = new Date().getTime();
      return meter ? Promise.resolve() : Promise.reject({code: 404, error: 'Meter not found: ' + meterId});
    })
    .then(() => {
      return ParticleInterface.getDeviceInfo(meter.particleId);
    })
    .then(d => {
      deviceInfo = d;
      timestamps.particleInfo = new Date().getTime();
      return Promise.all(meter.loadedGoals.map(goal => {
        return goal.getCurrentProgress();
      }));
    })
    .then((meterGoals: any) => {

      timestamps.goalFetch = new Date().getTime();

      const timings = {
        meterFetch: timestamps.meterFetch - startTime,
        particleInfo: timestamps.particleInfo - timestamps.meterFetch,
        goalFetch: timestamps.goalFetch - timestamps.particleInfo
      };

      const meterJson = meter.toJSON();
      meterJson.online = deviceInfo.connected === true;

      meterJson.goals = meter.loadedGoals.map((goal, goalIdx) => {
        const goalJson = goal.toJSON();
        const goalProgress = meterGoals[goalIdx];
        goalJson.progress_percentage = goalProgress.percentage;
        goalJson.progress_lastUpdated = goalProgress.updatedAt;
        goalJson.progress_gallonsUsed = goalProgress.gallonsUsed;
        return goalJson;
      });

      console.log('Loaded meter ' + meter.id + ' for dashbaord with timings: ' + JSON.stringify(timings));

      return Promise.resolve(meterJson);
    });
  }


}
