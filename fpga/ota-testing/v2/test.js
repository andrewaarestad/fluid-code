const md5 = require('md5');
const fs = require('fs');
const stripEof = require('strip-eof');

const f = stripEof(fs.readFileSync('./fpga-v2.bit'));
//console.log("Read file: " + f);

//const b = Buffer.allocUnsafe(20).fill(33);
const b = 'asdf';

console.log("Read " + f.length + " bytes, MD5 = " + md5(f));
