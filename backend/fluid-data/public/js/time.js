var HOUR_MS = 60 * 60 * 1000;
var DAY_MS = 24 * HOUR_MS;
var WEEK_MS = 7 * 24 * HOUR_MS;
var YEAR_MS = 365 * DAY_MS;

var Time = {

  roundToStartOfHour: roundToStartOfHour,

  roundToStartOfDay: roundToStartOfDay,

  roundToStartOfMonth: roundToStartOfMonth,

  buildThisMonthDaysArray: buildThisMonthDaysArray

};

function roundToStartOfHour(unixTimeMs){
  return parseInt(unixTimeMs / HOUR_MS) * HOUR_MS;
}

function roundToStartOfDay(unixTimeMs){
  var startOfHour = roundToStartOfHour(unixTimeMs);
  var numHours = new Date(unixTimeMs).getUTCHours();
  return startOfHour - numHours * HOUR_MS;
}

function roundToStartOfMonth(unixTimeMs){
  var startOfDay = roundToStartOfDay(unixTimeMs);
  var numDaysIntoMonth = new Date(startOfDay).getUTCDate() - 1;
  return startOfDay - numDaysIntoMonth * DAY_MS;
}

function buildThisMonthDaysArray(unixTimeMs){
  var startOfMonth = roundToStartOfMonth(unixTimeMs);
  console.log("Start of month: " + JSON.stringify(startOfMonth));
  var day = new Date(startOfMonth);
  var daysInMonth = [day];
  day = new Date(day.getTime() + 24 * HOUR_MS);
  while (day.getUTCDate() != 1) {
    daysInMonth.push(day);
    day = new Date(day.getTime() + 24 * HOUR_MS);
  }
  return daysInMonth;
}