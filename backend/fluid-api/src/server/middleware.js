"use strict";
/**
 * @module Middleware
 * @type {*|exports|module.exports}
 */
Object.defineProperty(exports, "__esModule", { value: true });
// const bodyParser = require('body-parser');
// const passport = require('passport');
// //const expressLayouts = require('express-ejs-layouts');
// const cors = require('cors');
// const express = require('express');
// const path = require('path');
const cors = require("cors");
const passport = require("passport");
const base_1 = require("../controllers/shared/base");
const bodyParser = require("body-parser");
//const Admin = require('../models/admin');
class Middleware {
    static registerCustomMiddleware(expressApp) {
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
        if (process.env.INSTRUMENT_EACH_REQUEST === "true") {
            expressApp.use((req, res, next) => {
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
        expressApp.use((req, res, next) => {
            const contentType = req.headers["content-type"];
            if (req.method === 'GET') {
                // No body parsing required for GET requests
                next();
            }
            else if (req.method === 'DELETE' && contentType === undefined) {
                // Delete request with no content-type specified, don't parse a body
                next();
            }
            else if (contentType === undefined) {
                base_1.BaseRoute.errResponse(req, res, "BodyParsingMiddleware")(({ code: 400, error: { message: "Content-Type header not found: ", headers: req.headers } }));
            }
            else if (contentType.indexOf("multipart/form-data") > -1) {
                base_1.BaseRoute.errResponse(req, res, "BodyParsingMiddleware")(({ code: 400, error: "multipart/form-data not allowed for route: " + req.url }));
            }
            else if (contentType.indexOf("application/json") > -1) {
                bodyParser.json()(req, res, next);
            }
            else if (contentType.indexOf("application/x-www-form-urlencoded") !== -1) {
                bodyParser.urlencoded({ extended: true })(req, res, next);
            }
            else {
                base_1.BaseRoute.errResponse(req, res, "BodyParsingMiddleware")(({ code: 400, error: "Unsupported Content-Type: " + req.headers["content-type"] }));
            }
        });
        /**
         * Middleware for handling bad requests e.g. malformed JSON
         */
        expressApp.use(function (err, req, res, next) {
            console.log("error bad request: " + err);
            base_1.BaseRoute.errResponse(req, res, "BadRequestMiddleware")(({ code: 400, error: "bad request: " + err }));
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
exports.Middleware = Middleware;
/**
 * Force SSL for the request.
 *
 * Looks at Heroku X-FORWARDED-PROTO header to ensure SSL was used.
 *
 * @param req
 * @param res
 * @param next
 */
function forceSSL(req, res, next) {
    const host = req.headers["host"];
    if (req.headers["x-forwarded-proto"] !== 'https' && host && host.match(/localhost/) === null) {
        console.log("Insecure access, redirecting to secure. " + req.headers["host"]);
        res.redirect("https://" + req.headers["host"] + req.url);
    }
    else {
        next();
    }
}
//# sourceMappingURL=middleware.js.map