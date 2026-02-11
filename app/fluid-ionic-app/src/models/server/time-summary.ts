
import {ServerObject} from "./base";

export enum TimeSummaryResolution {
  Hour = 'hour',
  Day = 'day',
  Week = 'week',
  Month = 'month'
}


export interface TimeSummary extends ServerObject {
  
  
  meterId: number;
  
  timeWindow_startUnixMs: number;
  timeWindow_endUnixMs: number;
  
  stats_flowCount: number;
  stats_accumCount: number;
  
  accumulatorStart: number;
  accumulatorEnd: number;
  
  totalFlowGallons: number;
  
}
