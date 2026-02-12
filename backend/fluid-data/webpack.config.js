const fs = require('fs');
const path = require('path');

const webpack = require('webpack');

const nodeModules = {};

fs.readdirSync('node_modules')
.filter(x => {
  return ['.bin'].indexOf(x) === -1;
})
.forEach(mod => {
  return nodeModules[mod] = "commonjs " + mod;
}
);

module.exports = {

  entry: {
    api: ['./src/process-launchers/api.ts'],
    worker: ['./src/process-launchers/worker.ts'],
    'scripts/migrate-s3-data-to-dynamo': ['./src/scripts/migrate-s3-data-to-dynamo.ts']
  },

  mode: 'development',
  target: 'node',

  output: {
    path: path.join(__dirname, 'dist'),
    filename: '[name].bundle.js'
  },

  module: {
    rules: [
      {
        test: /\.ts|\.tsx$/,
        enforce: 'pre',
        loader: 'tslint-loader',
        // include: __dirname,
        options: require('./tslint.config')
      },
      {
        test: /\.tsx?$/,
        loader: 'ts-loader'
      }
    ]
  },

  plugins: [],

  resolve: {
    extensions: ['.ts', '.tsx', '.js']
  },

  externals: nodeModules,

  devtool: 'source-map'

};