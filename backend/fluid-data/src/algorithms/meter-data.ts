import {unitOfTime, Moment} from 'moment';
import moment = require('moment');
import {IDynamoRecord} from '../models/local/dynamo-record';


export interface ISplitDataUpload {
  startOfTimeInterval: Moment,
  timeUnit: unitOfTime.StartOf,
  data: Array<IDynamoRecord>
}

export interface ISplitDataUploads {
  [key: number]: ISplitDataUpload;
}

export interface ISplitDataPacket {
  first: IDynamoRecord,
  second: IDynamoRecord
}

export class MeterDataAlgorithms {


  public static splitSingleDataPacket(packet: IDynamoRecord, splitTimeUnit: unitOfTime.StartOf): ISplitDataPacket {

    // console.log('Splitting data packet on ' + splitTimeUnit +', start = ' + packet.startTimeUnixMs + ', end = ' + packet.endTimeUnixMs);


    const firstEpochStartTime = moment(new Date(packet.startTimeUnixMs)).startOf(splitTimeUnit).toDate().getTime();
    const secondEpochStartTime = moment(new Date(packet.endTimeUnixMs)).startOf(splitTimeUnit).toDate().getTime();

    let currentTimeMs = packet.startTimeUnixMs;
    let firstEpochAccumulator = packet.accumulator - packet.gallons;
    let secondEpochAccumulator: number | null = null;
    let firstEpochGallons = 0;
    let secondEpochGallons = 0;
    const firstEpochFlows: Array<number> = [];
    const secondEpochFlows: Array<number> = [];
    let currentStartOfHour: number;
    packet.flows.forEach(flowRate => {
      currentStartOfHour = moment(new Date(currentTimeMs)).startOf(splitTimeUnit).toDate().getTime();
      //console.log('Testing start of hour: ' + currentStartOfHour + ' === ' + firstEpochStartTime);

      // gallons this second = flow rate (gal/min) / 60 (gal/sec) * 1 sec
      const gallonsThisSecond = flowRate / 60;
      if (currentStartOfHour === firstEpochStartTime) {
        firstEpochFlows.push(flowRate);
        firstEpochAccumulator += gallonsThisSecond;
        firstEpochGallons += gallonsThisSecond;
      } else {
        if (secondEpochAccumulator === null) {
          secondEpochAccumulator = firstEpochAccumulator;
        }
        secondEpochFlows.push(flowRate);
        secondEpochAccumulator += gallonsThisSecond;
        secondEpochGallons += gallonsThisSecond;
      }
      currentTimeMs += 1000;
    });

    const firstEpochItem: IDynamoRecord = {
      firmwareVersion: packet.firmwareVersion,
      particleVersion: packet.particleVersion,
      meterVersion: packet.meterVersion,
      startTimeUnixMs: packet.startTimeUnixMs,
      endTimeUnixMs: secondEpochStartTime - 1,
      signalStrengthMetric: packet.signalStrengthMetric,
      signalStrength: packet.signalStrength,
      accumulator: firstEpochAccumulator,
      gallons: firstEpochGallons,
      flows: firstEpochFlows,
      particleId: packet.particleId,
      endingTemperature: packet.endingTemperature
    };

    secondEpochAccumulator = secondEpochAccumulator || firstEpochAccumulator;

    const secondEpochItem: IDynamoRecord = {
      firmwareVersion: packet.firmwareVersion,
      particleVersion: packet.particleVersion,
      meterVersion: packet.meterVersion,
      startTimeUnixMs: secondEpochStartTime,
      endTimeUnixMs: packet.endTimeUnixMs,
      signalStrengthMetric: packet.signalStrengthMetric,
      signalStrength: packet.signalStrength,
      accumulator: secondEpochAccumulator,
      gallons: secondEpochGallons,
      flows: secondEpochFlows,
      particleId: packet.particleId,
      endingTemperature: packet.endingTemperature
    };

    // console.log('Split a single data item into two packets with ' + firstEpochItem.flows.length + ' and ' + secondEpochItem.flows.length + ' flows, split on the ' + splitTimeUnit + ', counter was ' + currentTimeMs);

    return {
      first: firstEpochItem,
      second: secondEpochItem
    };
  }


  public static sortDataIntoTimeGroupings(items: Array<IDynamoRecord>, splitTimeUnit: unitOfTime.StartOf): ISplitDataUploads {

    const buckets: ISplitDataUploads = {};
    items.forEach((item: IDynamoRecord) => {

      const itemRoundedStartTime = moment(new Date(item.startTimeUnixMs)).startOf(splitTimeUnit).toDate().getTime();
      const itemRoundedEndTime = moment(new Date(item.endTimeUnixMs)).startOf(splitTimeUnit).toDate().getTime();

      if (itemRoundedStartTime === itemRoundedEndTime) {
        if (buckets[itemRoundedStartTime]) {
          buckets[itemRoundedStartTime].data.push(item);
        } else {
          buckets[itemRoundedStartTime] = {
            startOfTimeInterval: moment(itemRoundedStartTime),
            timeUnit: splitTimeUnit,
            data: [item]
          };
        }
      } else {

        // This item spans multiple time units, we need to break it into two units

        // console.log('Detected need to split item, roundedStartTime = ' + itemRoundedStartTime + ', roundedEndTime = ' + itemRoundedEndTime);

        const splitItems = this.splitSingleDataPacket(item, splitTimeUnit);

        if (buckets[itemRoundedStartTime]) {
          buckets[itemRoundedStartTime].data.push(splitItems.first);
        } else {
          buckets[itemRoundedStartTime] = {
            startOfTimeInterval: moment(itemRoundedStartTime),
            timeUnit: splitTimeUnit,
            data: [splitItems.first]
          };
        }
        if (buckets[itemRoundedEndTime]) {
          buckets[itemRoundedEndTime].data.push(splitItems.second);
        } else {
          buckets[itemRoundedEndTime] = {
            startOfTimeInterval: moment(itemRoundedEndTime),
            timeUnit: splitTimeUnit,
            data: [splitItems.second]
          };
        }
      }
    });

    // console.log('Split ' + items.length + ' items into ' + Object.keys(buckets).length + ' groupings by ' + splitTimeUnit + '...');

    return buckets;
  }


}
