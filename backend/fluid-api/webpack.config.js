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
    api: ['./src/entry-points/api.ts']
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