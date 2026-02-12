# FLUID Admin Portal v1.0

### To start this app for the first time
1. Create an env var, `FLUID_HOST`, for your desired dev domain. I'm using fluid.test.
    * On mac, add `export FLUID_HOST=fluid.test` to your .bash_profile.
2. Create a hosts entry for your dev domain pointing to 127.0.0.1
3. Install [Node and NPM](https://nodejs.org/en/download/). Development is being done on Node version specified in .nvmrc file.
4. Install [Yarn](https://yarnpkg.com/en/docs/install)
5. Open Terminal
6. Clone the repo
7. `yarn`
8. `yarn start`

###Environment Variable Support
* Put necessary env vars in the appropriate `.env.*` file
* Format is `FLUID_ENV_VAR_NAME=value`
* They must begin with `FLUID_` to be included in the build
* Any local variables you don't want committed go in `.env.local`

###Deployment
* Use the buildpack: https://github.com/mars/create-react-app-buildpack.git

git push heroku master

###Technology
* React
* React-router
* Redux
* Webpack
* Babel
* Sass

Bootstrapped with Facebook's create-react-app.
