"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const passport = require("passport");
const token_1 = require("../models/postgres/token");
const base_1 = require("../controllers/shared/base");
const passport_http_bearer_1 = require("passport-http-bearer");
passport.serializeUser((user, done) => {
    done(null, user);
});
passport.deserializeUser((user, done) => {
    done(null, user);
});
/**
 * Get a user for an authenticated-user Bearer token.
 */
passport.use('authenticatedUserToken', new passport_http_bearer_1.Strategy({
    passReqToCallback: true,
    scope: "authenticatedUserToken",
    realm: "all"
}, (req, accessToken, callback) => {
    token_1.Token.getUserForTokenValue(accessToken, req)
        .then(user => {
        callback(null, user);
    })
        .catch(err => {
        console.log("Auth error: " + JSON.stringify(err));
        callback(null, false, { message: "Insufficient privileges", scope: "adminUserToken" });
    });
}));
/**
 * Get an admin user for an authenticated-user Bearer token.
 */
passport.use('adminUserToken', new passport_http_bearer_1.Strategy({
    passReqToCallback: true,
    scope: "adminUserToken",
    realm: "all"
}, (req, accessToken, callback) => {
    token_1.Token.getUserForTokenValue(accessToken, req)
        .then(user => {
        if (user.isAdmin()) {
            callback(null, user);
        }
        else {
            callback(null, false, { message: "403", scope: "adminUserToken" });
        }
    })
        .catch(err => {
        callback(null, false, { message: err, scope: "adminUserToken" });
    });
}));
class Auth {
}
Auth.authenticatedUser = handlerGenerator('authenticatedUserToken');
Auth.adminUser = handlerGenerator('adminUserToken');
exports.Auth = Auth;
/**
 * Authorization handler generator.
 *
 * @param strategy - String or Array of strategies to use.
 * @returns {Function}
 */
function handlerGenerator(strategy) {
    return (req, res, next) => {
        passport.authenticate(strategy, (error, user, options) => {
            if (error) {
                base_1.BaseRoute.errResponse(req, res, "Auth")({ code: 500, error: error });
            }
            else if (options !== undefined && typeof options === "string" && options.indexOf("error_description=\"403\"") !== -1) {
                base_1.BaseRoute.errResponse(req, res, "Auth")({ code: 403, error: "Unauthorized." });
            }
            else if (!user) {
                console.log("Auth failed for route: " + req.url);
                base_1.BaseRoute.errResponse(req, res, "Auth")({ code: 401, error: "Authentication failure." });
            }
            else {
                req.user = user;
                next();
            }
        })(req, res, next);
    };
}
//# sourceMappingURL=auth.js.map