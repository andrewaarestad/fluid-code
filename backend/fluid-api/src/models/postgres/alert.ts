
import {PostgresModel} from 'ts-postgres-model';
import {AdminOnlyScope} from '../../auth/access-control/scopes/admin-only';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {User} from './user';


export class Alert extends PostgresModel<Alert> {

  // ==============================
  //  Model Configuration
  // ==============================

  public get tableName(): string {
    return 'alerts';
  }

  public defaultReadAclScope = new OwnerOnlyScope();
  public defaultWriteAclScope = new OwnerOnlyScope();

  public get columns() {
    return {
      userId: 'userId',
      meterId: 'meterId',
      name: 'name',
      enabled: 'enabled',
      flowRateTrigger_minimumRate: 'flowRateTrigger_minimumRate',
      triggerAfterXSeconds: 'triggerAfterXSeconds',
      notifyEveryXSeconds: 'notifyEveryXSeconds',
      triggerState: 'triggerState',
      stateTransitionedAt_idle: 'stateTransitionedAt_idle',
      stateTransitionedAt_overThreshold: 'stateTransitionedAt_overThreshold',
      stateTransitionedAt_triggered: 'stateTransitionedAt_triggered',
      temperatureTrigger_targetTemperature: 'temperatureTrigger_targetTemperature',
      notifyIfAbove: 'notifyIfAbove',
      notifyEmails: 'notifyEmails'
    };
  }


  public get readOnlyColumns() {
    return [
      'userId'
    ];
  }

  public static get triggerStates() {
    return {
      idle: 'idle',
      untriggered_over_threshold: 'untriggered_over_threshold',
      triggered: 'triggered'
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
    return {
      user: 'user'
    };
  }

  public user(): User {
    return this.belongsTo(User, 'userId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedUser(): User {
    return this.related(Alert.relationships.user) as User;
  }

  // ==============================
  //  Column getter/setters
  // ==============================

  get userId(): number { return this.get(this.columns.userId); }
  set userId(value: number) { this.set(this.columns.userId, value); }

  get meterId(): number { return this.get(this.columns.meterId); }
  set meterId(value: number) { this.set(this.columns.meterId, value); }

  get name(): string { return this.get(this.columns.name); }
  set name(value: string) { this.set(this.columns.name, value); }

  get enabled(): boolean { return this.get(this.columns.enabled); }
  set enabled(value: boolean) { this.set(this.columns.enabled, value); }

  get flowRateTrigger_minimumRate(): number { return this.get(this.columns.flowRateTrigger_minimumRate); }
  set flowRateTrigger_minimumRate(value: number) { this.set(this.columns.flowRateTrigger_minimumRate, value); }

  get triggerAfterXSeconds(): number { return this.get(this.columns.triggerAfterXSeconds); }
  set triggerAfterXSeconds(value: number) { this.set(this.columns.triggerAfterXSeconds, value); }

  get notifyEveryXSeconds(): number { return this.get(this.columns.notifyEveryXSeconds); }
  set notifyEveryXSeconds(value: number) { this.set(this.columns.notifyEveryXSeconds, value); }

  get triggerState(): string { return this.get(this.columns.triggerState); }
  set triggerState(value: string) { this.set(this.columns.triggerState, value); }

  get stateTransitionedAt_idle(): Date | null { return this.get(this.columns.stateTransitionedAt_idle); }
  set stateTransitionedAt_idle(value: Date | null) { this.set(this.columns.stateTransitionedAt_idle, value); }

  get stateTransitionedAt_overThreshold(): Date | null { return this.get(this.columns.stateTransitionedAt_overThreshold); }
  set stateTransitionedAt_overThreshold(value: Date | null) { this.set(this.columns.stateTransitionedAt_overThreshold, value); }

  get stateTransitionedAt_triggered(): Date | null { return this.get(this.columns.stateTransitionedAt_triggered); }
  set stateTransitionedAt_triggered(value: Date | null) { this.set(this.columns.stateTransitionedAt_triggered, value); }

  get temperatureTrigger_targetTemperature(): number { return this.get(this.columns.temperatureTrigger_targetTemperature); }
  set temperatureTrigger_targetTemperature(value: number) { this.set(this.columns.temperatureTrigger_targetTemperature, value); }

  get notifyIfAbove(): boolean { return this.get(this.columns.notifyIfAbove); }
  set notifyIfAbove(value: boolean) { this.set(this.columns.notifyIfAbove, value); }

  get notifyEmails(): Array<string> { return this.get(this.columns.notifyEmails); }
  set notifyEmails(value: Array<string>) { this.set(this.columns.notifyEmails, value); }

  // ==============================
  //  Business Logic
  // ==============================


}
