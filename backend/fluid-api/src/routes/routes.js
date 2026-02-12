"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const user_1 = require("../controllers/user/user");
const auth_1 = require("../controllers/auth/auth");
const contracts_1 = require("../controllers/contracts/contracts");
const admin_1 = require("../controllers/admin/admin");
const auth_2 = require("../auth/auth");
const dashboard_controller_1 = require("../controllers/dashboard/dashboard-controller");
class Routes {
    static registerV1UnauthenticatedRoutes(app) {
        const router = express.Router();
        router.route('/login')
            .post(auth_1.AuthController.Login);
        router.route('/signup')
            .post(user_1.UserController.Signup);
        router.route('/forgot_password')
            .post(user_1.UserController.ForgotPassword);
        router.route('/reset_password')
            .post(user_1.UserController.ResetPassword);
        app.use('/api/v1', router);
    }
    static registerV1UserRoutes(app) {
        const router = express.Router();
        router.route('/contracts')
            .get(contracts_1.ContractsController.Query)
            .post(contracts_1.ContractsController.Post);
        router.route('/contracts/:contract_id')
            .get(contracts_1.ContractsController.Get)
            .put(contracts_1.ContractsController.Put);
        router.route('/contracts/:contract_id/mark_deleted')
            .get(contracts_1.ContractsController.MarkDeleted);
        router.route('/dashboard')
            .get(dashboard_controller_1.DashboardController.Get);
        app.use("/api/v1", auth_2.Auth.authenticatedUser, router);
    }
    static registerV1AdminRoutes(app) {
        const router = express.Router();
        router.route('/profitability/test')
            .post(admin_1.AdminController.TestProfitability);
        router.route('/profitability/manual_update')
            .post(admin_1.AdminController.ManualProfitabilityUpdate);
        router.route('/users')
            .get(user_1.UserController.Query);
        router.route('/users/:user_id')
            .get(user_1.UserController.Get)
            .put(user_1.UserController.Put)
            .delete(user_1.UserController.Delete);
        app.use('/admin/v1', auth_2.Auth.adminUser, router);
    }
}
exports.Routes = Routes;
//# sourceMappingURL=routes.js.map