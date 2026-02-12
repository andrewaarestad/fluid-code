
export interface IDynamoRecord {
  firmwareVersion: number,
  particleVersion: number,
  meterVersion: number,
  startTimeUnixMs: number,
  endTimeUnixMs: number,
  signalStrengthMetric: number,
  signalStrength: number,
  accumulator: number,
  gallons: number,
  flows: Array<number>,
  particleId: string,
  endingTemperature: number
}