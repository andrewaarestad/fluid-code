var SoftAPSetup = require('../index');
var config = require('./config');
var path = require('path');

var sap = new SoftAPSetup();

if(!config.get('ssid')) {

	console.log("* Please specify the ssid of the AP with which you wish to connect your device...");
	console.log("Example: %s %s --ssid BestWiFiNetworkEver --password SuperSecretPassword --security wpa2_mixed",
		process.argv[0], path.relative(process.cwd(), __filename));
	process.exit(1);
}

function deviceInfo() {
	console.log("Obtaining device information...");
	sap.deviceInfo(claim);
}

deviceInfo();

function claim(err, dat) {
	if (err) {
		console.log('Error obtaining device information', err);
		deviceInfo();
		return;
	}
	console.log(dat);
	console.log("-------");
	console.log("Obtained device information. Setting claim code...");
	sap.setClaimCode("wat", key);
}

function key(err, dat) {

	if (err) { throw err; }
	console.log(dat);
	console.log("-------");
	console.log("Requesting public key...");
	sap.publicKey(scan);
}

function scan(err, dat) {

	if(err) { throw err; }
	console.log(dat);
	console.log("-------");
	console.log("Received public key. Scanning for APs...");
	sap.scan(configure);
}

function configure(err, dat) {

	if (err) {
		throw err;
	}
	console.log('Found networks:');
	console.log(dat);
	var matchedNetwork;
	dat.forEach(function(network) {
		console.log(network.ssid);
    console.log(' - ' + network.rssi);
    console.log(' - ' + network.sec.toString(16));
    console.log(network.ssid + ' === ' + config.get('ssid'));
    if (network.ssid === config.get('ssid')){
    	console.log('Matched!');
      matchedNetwork = network;
		}
	})
	//console.log(dat);
	console.log("-------");
	console.log("Scanned APs. Configuring device...");

	if (matchedNetwork){
    sap.configure({
      ssid: config.get('ssid')
      , channel: matchedNetwork.ch
      , password: config.get('password') || undefined
      , sec: matchedNetwork.sec
    }, connect);
	} else {
		console.log("Couldn't match network!");
	}


}

function connect(err, dat) {

	if(err) { throw err; }
  console.log('Configure response: ' + JSON.stringify(dat));
	console.log("Configured device. Issuing connect request...");

	sap.connect(done);
}

function done(err, dat) {

	if(err) { throw err; }
	console.log("Successfully sent connect request. Now wait for breathing cyan!");

}
