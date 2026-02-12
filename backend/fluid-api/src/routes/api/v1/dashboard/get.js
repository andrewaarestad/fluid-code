"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const base_1 = require("../../../../controllers/shared/base");
const profitability_projection_1 = require("../../../models/profitability-projection");
const agricharts_1 = require("../../../interfaces/agricharts");
class GetDashboardRoute extends base_1.BaseRoute {
    constructor() { super(); }
    handleRequest(params, req, res) {
        let projections;
        console.log("User memberships: " + JSON.stringify(req.user.loadedMemberships));
        return Promise.all(req.user.loadedCompanies.map((company) => {
            return new profitability_projection_1.ProfitabilityProjection({}).query(qb => {
                qb.where(profitability_projection_1.ProfitabilityProjection.columns.companyId, company.id);
                qb.orderBy(profitability_projection_1.ProfitabilityProjection.columns.computedAt, 'desc');
                qb.limit(1);
            }).fetchForRequest(req);
        }))
            .then(p => {
            projections = p;
            return agricharts_1.Agricharts.fetchDummyData();
        })
            .then(dummyData => {
            req.user.loadedCompanies.forEach((company, index) => {
                company.profitabilityProjection = projections[index];
            });
            return Promise.resolve({
                companies: req.user.loadedCompanies,
                marketData: dummyData
            });
        });
    }
}
exports.GetDashboardRoute = GetDashboardRoute;
//# sourceMappingURL=get.js.map