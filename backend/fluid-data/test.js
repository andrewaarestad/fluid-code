const moment = require('moment')

const tt = '1480485600000';

console.log(new Date(tt));

console.log(moment(tt).startOf('week').toDate().getTime())