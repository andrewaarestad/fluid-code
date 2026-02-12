"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const path = require("path");
const middleware_1 = require("./middleware");
const routes_1 = require("../routes/routes");
const postgres_1 = require("../interfaces/postgres");
class Server {
    static bootstrap() {
        return new Server();
    }
    constructor() {
        this.app = express();
        Server.setupDatabase();
        this.config();
        this.middleware();
        this.routes();
    }
    static setupDatabase() {
        postgres_1.Postgres.start();
    }
    config() {
        this.app.use(express.static(path.join(__dirname, "public")));
        //this.app.use(errorHandler());
    }
    middleware() {
        middleware_1.Middleware.registerCustomMiddleware(this.app);
    }
    routes() {
        routes_1.Routes.registerV1UnauthenticatedRoutes(this.app);
        routes_1.Routes.registerV1UserBearerTokenRoutes(this.app);
        routes_1.Routes.registerV1AdminBearerTokenRoutes(this.app);
    }
}
exports.Server = Server;
//# sourceMappingURL=server.js.map