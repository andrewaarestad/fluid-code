

import {Alert} from '../models/database/alert';
import {Meter} from '../models/database/meter';
import {IDynamoRecord} from '../models/local/dynamo-record';

export class AlertsAlgorithms {

  public static updateAlertsForMeter(meter: Meter, latestData: Array<IDynamoRecord>): Promise<any> {

    return Alert.where<Alert>({
      meterId: meter.id,
      enabled: true
    }).fetchAllIgnoringReadAcl({
      withRelated: [
        Alert.relationships.user,
        Alert.relationships.meter
      ]
    })
    .then(alerts => {
      return Promise.all(alerts.map(alert => {
        return alert.process(latestData || []);
      }));
    });

  }

}
