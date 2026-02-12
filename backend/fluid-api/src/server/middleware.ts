/**
 * @module Middleware
 * @type {*|exports|module.exports}
 */


// const bodyParser = require('body-parser');
// const passport = require('passport');
// //const expressLayouts = require('express-ejs-layouts');
// const cors = require('cors');
// const express = require('express');
// const path = require('path');

import bodyParser = require('body-parser');
import * as cors from 'cors';
import {Application, NextFunction, Request, Response} from 'express';
import * as passport from 'passport';
import {Controller} from 'ts-express-controller';

//const Admin = require('../models/admin');

export class Middleware {

  public static registerCustomMiddleware(expressApp: Application){
    /**
     * Permissive CORS
     */
    expressApp.use(cors());
    expressApp.options('*', cors()); // include before other routes

    /**
     * Express layouts, public assets
     */
    //expressApp.use(expressLayouts);
    //expressApp.use(express.static(path.join(__dirname, 'public')));


    expressApp.use(forceSSL);

    /**
     * Instrument each request
     */
    if (process.env.INSTRUMENT_EACH_REQUEST === 'true') {
      expressApp.use((req: Request, res: Response, next: NextFunction) => {
        console.log(req.method, req.url);
        next();
      });
    }


    /**
     * Authentication middleware
     */
    expressApp.use(passport.initialize());


    /**
     * BODY PARSING MIDDLEWARE
     */
    expressApp.use((req: Request, res: Response, next: NextFunction) => {
      const contentType = req.headers['content-type'];
      if (req.method === 'GET') {
        // No body parsing required for GET requests
        next();
      } else if (req.method === 'DELETE' && contentType === undefined) {
        // Delete request with no content-type specified, don't parse a body
        next();
      } else if (contentType === undefined) {
        Controller.errResponse(req, res, 'BodyParsingMiddleware')(({code: 400, error: {message: 'Content-Type header not found: ', headers: req.headers} }));
      } else if (contentType.indexOf('multipart/form-data') > -1) {
        Controller.errResponse(req, res, 'BodyParsingMiddleware')(({code: 400, error: 'multipart/form-data not allowed for route: ' + req.url }));
      } else if (contentType.indexOf('application/json') > -1) {
        bodyParser.json()(req, res, next);
      } else if (contentType.indexOf('application/x-www-form-urlencoded') !== -1) {
        bodyParser.urlencoded({extended: true})(req, res, next);
      } else {
        Controller.errResponse(req, res, 'BodyParsingMiddleware')(({code: 400, error: 'Unsupported Content-Type: ' + req.headers['content-type'] }));
      }
    });

    /**
     * Middleware for handling bad requests e.g. malformed JSON
     */
    expressApp.use(function(err: Error, req: Request, res: Response, next: NextFunction) {
      console.log('error bad request: ' + err);
      Controller.errResponse(req, res, 'BadRequestMiddleware')(({code: 400, error: 'bad request: ' + err }));
    });

    /**
     * Middleware for parsing queries with population and/or selection
     */
    // expressApp.use((req: Request, res: Response, next: NextFunction) => {
    //   if (req.query.populate !== undefined) {
    //     let queryPopulate = null;
    //     try {
    //       queryPopulate = JSON.parse(req.query.populate);
    //       req.populate = queryPopulate;
    //     } catch (err) {
    //       res.status(400).json("Failed to parse population request, 'populate' must be a JSON array: " + req.query.populate + " - " + err);
    //       return;
    //     }
    //   } else {
    //     req.populate = [];
    //   }
    //
    //   if (req.query.select !== undefined) {
    //     let querySelect = null;
    //     try {
    //       querySelect = JSON.parse(req.query.select);
    //       req.select = querySelect;
    //     } catch (err) {
    //       res.status(400).json("Failed to parse selection request, 'select' must be a JSON array: " + req.query.select + " - " + err);
    //       return;
    //     }
    //   } else {
    //     req.select = [];
    //   }
    //
    //   next();
    //
    // });


    /**
     * Middleware for parsing pagination params
     */
    // expressApp.use((req: Request, res: Response, next: NextFunction) => {
    //   let pageSize = 5;
    //   let pageNum = 0;
    //   if (req.query.pageSize !== undefined) {
    //     pageSize = parseInt(req.query.pageSize);
    //   }
    //   if (req.query.pageNum !== undefined) {
    //     pageNum = parseInt(req.query.pageNum);
    //   }
    //   req.pagination = {
    //     skip: pageNum * pageSize,
    //     limit: pageSize,
    //     pageSize: pageSize,
    //     pageNum: pageNum
    //   };
    //   next();
    // });

    /**
     * Middleware for verbose queries
     */
    // expressApp.use((req: Request, res: Response, next: NextFunction) => {
    //   //console.log("Verbosity middleware");
    //   req.verbose = req.query.verbose === "1";
    //   next();
    // });
  }

}

const whitelistInsecureUrls = [
  '/api/v1/firmware/update'
];

const urlIsAllowedInsecure = (url: string) => {
  let allowed = false;
  whitelistInsecureUrls.forEach(whiteListUrl => {
    if (url.indexOf(whiteListUrl) !== -1){
      allowed = true;
    }
  });

  return allowed;
};

/**
 * Force SSL for the request.
 *
 * Looks at Heroku X-FORWARDED-PROTO header to ensure SSL was used.
 *
 * @param req
 * @param res
 * @param next
 */
const forceSSL = (req: Request, res: Response, next: NextFunction) => {
  const host = req.headers['host'] as string;
  if (req.headers['x-forwarded-proto'] !== 'https' &&
    host &&
    host.match(/localhost/) === null &&
    !urlIsAllowedInsecure(req.url)) {

    console.log('Insecure access, redirecting to secure. ' + req.headers['host']);
    res.redirect('https://' + req.headers['host'] + req.url);

  } else {

    next();

  }
};
