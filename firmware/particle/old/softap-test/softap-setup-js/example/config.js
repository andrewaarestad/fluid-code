function Config() {
	return {
		'ssid' : 'Johnshoy-Aarestad',
		'password' : 'BellaNovaBeta1113',
		//'security' : 'WPA2-ASK',

		get: function(key) {
			return this[key];
		}
	};
}

module.exports = new Config();
