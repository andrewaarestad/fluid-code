
import {PromiseQueue} from 'hc-utilities';
import {PostgresModel} from 'ts-postgres-model';
import {OwnerOnlyScope} from '../../auth/access-control/scopes/owner-only';
import {AmazonSES} from '../../interfaces/amazon-ses';
import {IDynamoRecord} from '../local/dynamo-record';
import {AlertNotification} from './alert-notification';
import {Meter} from './meter';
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
      user: 'user',
      meter: 'meter'
    };
  }

  public user(): User {
    return this.belongsTo(User, 'userId');
  }

  public meter(): Meter {
    return this.belongsTo(Meter, 'meterId');
  }

  // ==============================
  //  Eager loading accessors
  // ==============================

  get loadedUser(): User {
    return this.related(Alert.relationships.user) as User;
  }

  get loadedMeter(): Meter {
    return this.related(Alert.relationships.meter) as Meter;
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
  //  Convenience Getters
  // ==============================

  get isTemperatureAlert(): boolean {
    return this.temperatureTrigger_targetTemperature !== null;
  }

  get isFlowAlert(): boolean {
    return this.temperatureTrigger_targetTemperature === null;
  }

  get typeDescription(): string {
    if (this.isFlowAlert) {
      return 'Water Flow';
    } else {
      return 'Temperature';
    }
  }


  // ==============================
  //  Business Logic
  // ==============================


  /**
   * Process alert
   *
   *
   * Trigger State Machine:
   * - state: idle, untriggered_over_threshold, triggered
   * - active: boolean
   * - firstTriggeredDate: Date
   * -
   *
   * @returns {Promise<any>}
   */
  public process(latestData: Array<IDynamoRecord>): Promise<any> {

    const queue = new PromiseQueue(1);
    if (this.temperatureTrigger_targetTemperature) {
      return queue.runAllPromiseFunctions(latestData.map(dynamoRecord => {
        return () => {
          return this.processTemperature(dynamoRecord.endingTemperature, new Date(dynamoRecord.endTimeUnixMs));
        };
      }));

    } else {

      let pFunctions: Array<any> = [];
      latestData.forEach(dynamoRecord => {
        dynamoRecord.flows.forEach((flowRate, index) => {
          pFunctions.push(() => {
            return this.processFlowRate(flowRate, new Date(dynamoRecord.startTimeUnixMs + index * 1000));
          });
        });
      });

      return queue.runAllPromiseFunctions(pFunctions);

    }
  }

  private processFlowRate(flowRate: number, timestamp: Date): Promise<any> {

    if (this.triggerState === Alert.triggerStates.idle) {

      if (this.flowRateIsAboveThreshold(flowRate)){
        // if (this.meterId === 7){
        //   console.log(' - Set untriggeredOverThreshold from flow rate: ' + flowRate);
        // }
        //   console.log(' - meterId: ' + this.meterId + ' - Set untriggeredOverThreshold from flow rate: ' + flowRate);
        return this.transitionToUntriggeredAboveThreshold(timestamp);
      } else {
        // if (this.meterId === 7){
        //   console.log(' - idle, Flow rate ' + flowRate + ' didnt put us over threshold');
        // }
        return Promise.resolve();
      }

    } else if (this.triggerState === Alert.triggerStates.untriggered_over_threshold){

      if (this.stateTransitionedAt_overThreshold === null) {
        console.log('Warning, state was untriggerredOverThreshold but stateTransitionedAt_overThreshold was null...');
        this.stateTransitionedAt_overThreshold = timestamp;
        return this.saveIgnoringWriteAcl();
      } else if (!this.flowRateIsAboveThreshold(flowRate)){
        // console.log('Triggerred idle transition after ' + (timestamp.getTime() - this.stateTransitionedAt_overThreshold.getTime()) + ' ms above threshold due to flow rate of ' + flowRate);
        return this.transitionToIdle(timestamp);
      } else if (timestamp.getTime() - this.stateTransitionedAt_overThreshold.getTime() > this.triggerAfterXSeconds * 1000){
        // if (this.meterId === 7){
        //   console.log(' - Triggerred from flow rate: ' + flowRate + ' after ' + (timestamp.getTime() - this.stateTransitionedAt_overThreshold.getTime()) + ' ms');
        // }
        return this.transitionToTriggered(timestamp);
      } else {
        // if (this.meterId === 7){
        //   console.log(' - untriggerredOverThreshold, Flow rate ' + flowRate + ' didnt trigger');
        // }
        return Promise.resolve();
      }

    } else {

      if (!this.flowRateIsAboveThreshold(flowRate)){
        return this.transitionToIdle(timestamp);
      } else {
        return this.handleTriggered(flowRate);
      }
    }
  }

  private processTemperature(temperature: number, timestamp: Date): Promise<any> {
    if (this.triggerState === Alert.triggerStates.idle) {

      if (this.temperatureIsAboveOrBelowThreshold(temperature)){
        return this.transitionToUntriggeredAboveThreshold(timestamp);
      } else {
        return Promise.resolve();
      }

    } else if (this.triggerState === Alert.triggerStates.untriggered_over_threshold){

      if (!this.temperatureIsAboveOrBelowThreshold(temperature)){
        return this.transitionToIdle(timestamp);
      } else if (this.stateTransitionedAt_overThreshold === null) {
        console.log('Warning, stateTransitionedAt_overThreshold was null...');
        this.stateTransitionedAt_overThreshold = timestamp;
        return this.saveIgnoringWriteAcl();
      } else if (timestamp.getTime() - this.stateTransitionedAt_overThreshold.getTime() > this.triggerAfterXSeconds * 1000){
        return this.transitionToTriggered(timestamp);
      } else {
        return Promise.resolve();
      }

    } else {

      if (!this.temperatureIsAboveOrBelowThreshold(temperature)){
        return this.transitionToIdle(timestamp);
      } else {
        return this.handleTriggered(temperature);
      }
    }
  }


  private flowRateIsAboveThreshold(flowRate: number): boolean {
    if (this.flowRateTrigger_minimumRate !== null){
      return flowRate > this.flowRateTrigger_minimumRate;
    } else {
      return false;
    }
  }

  private temperatureIsAboveOrBelowThreshold(temperature: number): boolean {
    if (this.temperatureTrigger_targetTemperature !== null) {
      return temperature > this.temperatureTrigger_targetTemperature && this.notifyIfAbove ||
        temperature < this.temperatureTrigger_targetTemperature && !this.notifyIfAbove;
    } else {
      return false;
    }
  }


  private transitionToIdle(timestamp: Date): Promise<Alert> {
    console.log('Alert ' + this.id + ' (meter ' + this.meterId + ') - transitionToIdle');
    this.triggerState = Alert.triggerStates.idle;
    this.stateTransitionedAt_idle = timestamp;
    // this.stateTransitionedAt_overThreshold = null;
    // this.stateTransitionedAt_triggered = null;
    return this.saveIgnoringWriteAcl();
  }

  private transitionToUntriggeredAboveThreshold(timestamp: Date): Promise<Alert> {
    // console.log('Alert ' + this.id + ' (meter ' + this.meterId + ') - transitionToUntriggeredAboveThreshold');
    this.triggerState = Alert.triggerStates.untriggered_over_threshold;
    // this.stateTransitionedAt_idle = null;
    this.stateTransitionedAt_overThreshold = timestamp;
    // this.stateTransitionedAt_triggered = null;
    return this.saveIgnoringWriteAcl();
  }

  private transitionToTriggered(timestamp: Date): Promise<Alert> {
    // console.log('Alert ' + this.id + ' (meter ' + this.meterId + ') - transitionToTriggered');
    this.triggerState = Alert.triggerStates.triggered;
    // this.stateTransitionedAt_idle = null;
    // this.stateTransitionedAt_overThreshold = null;
    this.stateTransitionedAt_triggered = timestamp;
    return this.saveIgnoringWriteAcl();
  }

  private handleTriggered(currentValue: number): Promise<any> {

    // console.log('Alert ' + this.id + ' (meter ' + this.meterId + ') - triggered!');


    return new AlertNotification({}).query(qb => {
      qb.where('alertId', this.id);
      qb.limit(1);
      qb.orderBy('alertSentAt', 'DESC');
    }).fetchIgnoringReadAcl()
    .then(alertNotification => {
      if (alertNotification === null){

        console.log('Alert ' + this.id + ' (meter ' + this.meterId + ') - latest alertNotification was null, sending notification');
        return this.sendNotification(currentValue);
      } else if (new Date().getTime() - alertNotification.alertSentAt.getTime() > this.notifyEveryXSeconds * 1000){
        console.log('Alert ' + this.id + ' (meter ' + this.meterId + ') - latest alertNotification was old, resending');
        return this.sendNotification(currentValue);
      } else {
        // console.log('Alert ' + this.id + ' (meter ' + this.meterId + ') - latest alertNotification was recent, skipping send');
        return Promise.resolve();
      }
    });

  }


  private sendNotification(currentValue: number): Promise<any> {

    // console.log('Alert ' + this.id + ' (meter ' + this.meterId + ') - sending the notification');

    const alertNotification = new AlertNotification({
      userId: this.loadedUser.id,
      alertId: this.id,
      alertSentAt: new Date(),
      currentValue
    });
    return alertNotification.saveIgnoringWriteAcl()
    .then(() => {
      return AmazonSES.sendAlertNotificationEmail(this.loadedUser, this);
    });


  }

}
