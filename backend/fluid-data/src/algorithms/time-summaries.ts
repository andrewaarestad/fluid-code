
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const YEAR_MS = 365 * DAY_MS;

export interface TimeWindow {
  start: number,
  end: number
}

export class TimeSummariesAlgorithms {

  public static getTimeWindowForDateAndType(unixTimeMs: number, type: string): TimeWindow {
    const TimeSummary = require('../models/time_summary');
    if (type == TimeSummary.types.hour){
      return exports.getHourWindowForDate(unixTimeMs);
    } else if (type == TimeSummary.types.day){
      return exports.getDayWindowForDate(unixTimeMs);
    } else if (type == TimeSummary.types.week){
      return exports.getWeekWindowForDate(unixTimeMs);
    } else if (type == TimeSummary.types.month){
      return exports.getMonthWindowForDate(unixTimeMs);
    } else {
      return exports.getYearWindowForDate(unixTimeMs);
    }
  }

  public static getHourWindowForDate(unixTimeMs: number){
    const startOfHour = TimeSummariesAlgorithms.roundToStartOfHour(unixTimeMs);
    const endOfHour = startOfHour + HOUR_MS;
    return window(startOfHour, endOfHour);
  }

  public static roundToStartOfHour(unixTimeMs: number) {
    return parseInt(JSON.stringify(unixTimeMs / HOUR_MS)) * HOUR_MS;
  }


  public static getDayWindowForDate(unixTimeMs: number){
    const startOfDay = roundToStartOfDay(unixTimeMs);
    const endOfDay = startOfDay + DAY_MS;
    return window(startOfDay, endOfDay);
  }


  public static getWeekWindowForDate(unixTimeMs: number){
    const startOfWeek = roundToStartOfWeek(unixTimeMs);
    const endOfWeek = startOfWeek + 7 * HOUR_MS;
    return window(startOfWeek, endOfWeek);
  }


  public static getMonthWindowForDate(unixTimeMs: number){
    const startOfMonth = roundToStartOfMonth(unixTimeMs);
    const endOfMonth = startOfMonth + daysInMonth(unixTimeMs) * DAY_MS;
    return window(startOfMonth, endOfMonth);
  }


  public static getYearWindowForDate(unixTimeMs: number){
    const startOfYear = roundToStartOfYear(unixTimeMs);
    const endOfYear = startOfYear + YEAR_MS;
    return window(startOfYear, endOfYear);
  }


  public static getBucketTimestampByType(unixTimeMs: number, type: string){
    const TimeSummary = require('../models/time_summary');
    if (type == TimeSummary.types.hour){
      return TimeSummariesAlgorithms.roundToStartOfHour(unixTimeMs);
    } else if (type == TimeSummary.types.day){
      return roundToStartOfDay(unixTimeMs);
    } else if (type == TimeSummary.types.week){
      return roundToStartOfWeek(unixTimeMs);
    } else if (type == TimeSummary.types.month){
      return roundToStartOfMonth(unixTimeMs);
    } else {
      return roundToStartOfYear(unixTimeMs);
    }
  }



}






/**
 * Round a UNIX timestamp to the start of the current day.
 * e.g. 14:05 => 0:00
 *
 * @param unixTimeMs
 * @returns {number}
 */
function roundToStartOfDay(unixTimeMs: number){
  const startOfHour = TimeSummariesAlgorithms.roundToStartOfHour(unixTimeMs);
  const numHours = new Date(unixTimeMs).getUTCHours();
  return startOfHour - numHours * HOUR_MS;
}

/**
 * Round a UNIX timestamp to the start of the current week.
 * e.g. 14:05 on Tuesday => 0:00 on Sunday
 *
 * @param unixTimeMs
 * @returns {number}
 */
function roundToStartOfWeek(unixTimeMs: number){
  const startOfDay = roundToStartOfDay(unixTimeMs);
  const numDays = new Date(unixTimeMs).getUTCDay();
  return startOfDay - numDays * DAY_MS;
}

/**
 * Round a UNIX timestamp to the start of the current month.
 * e.g. 14:05 on 10/27 => 0:00 on 10/1
 *
 * @param unixTimeMs
 * @returns {number}
 */
function roundToStartOfMonth(unixTimeMs: number){
  const startOfDay = roundToStartOfDay(unixTimeMs);
  const numDaysIntoMonth = new Date(startOfDay).getUTCDate();
  return startOfDay - numDaysIntoMonth * DAY_MS;
}

/**
 * Round a UNIX timestamp to the start of the current year.
 * e.g. 14:05 on 10/27/16 => 0:00 on 1/1/16
 *
 * @param unixTimeMs
 * @returns {number}
 */
function roundToStartOfYear(unixTimeMs: number){
  const tempDate = new Date(roundToStartOfMonth(unixTimeMs));
  tempDate.setUTCMonth(0);
  return tempDate.getTime() - tempDate.getUTCDate() * DAY_MS;
}

/**
 * Construct a time window object.
 *
 * @param start
 * @param end
 * @returns {{start: *, end: *}}
 */
function window(start: number, end: number): TimeWindow {
  return {
    start: start,
    end: end
  }
}

/**
 * Get the number of days in a month for a given UNIX timestamp.
 *
 * @param unixTimeMs
 * @returns {number}
 */
function daysInMonth(unixTimeMs: number): number {
  const date = new Date(unixTimeMs);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  return new Date(year, month, 0).getUTCDate();
}



