
import e = require('express');
import {Auth} from '../../../auth/auth';
import {AuthenticatedRouter} from '../../../server/authenticated-router';
import {QueryDataRoute} from '../../admin/v1/data/raw/get';
import {DeleteAlertRoute} from './alerts/:id/delete';
import {GetAlertRoute} from './alerts/:id/get';
import {PutAlertRoute} from './alerts/:id/put';
import {PostAlertRoute} from './alerts/post';
import {GetDashboardRoute} from './dashboard/get';
import {BarChartDataRoute} from './data/barchart/get';
import {QuerySummaryDataRoute} from './data/summary/get';
import {ForgotPasswordRoute} from './forgot_password/post';
import {DeleteGoalRoute} from './goals/:id/delete';
import {GetGoalRoute} from './goals/:id/get';
import {PutGoalRoute} from './goals/:id/put';
import {QueryGoalsRoute} from './goals/get';
import {PostGoalRoute} from './goals/post';
import {BearerTokenLogin} from './login/post';
import {GetMeterRoute} from './meters/:id/get';
import {GetMeterIpRoute} from './meters/:id/get_ip/get';
import {PutMeterRoute} from './meters/:id/put';
import {ShareMeterRoute} from './meters/:id/share/post';
import {UnclaimMeterRoute} from './meters/:id/unclaim/post';
import {UnshareMeterRoute} from './meters/:id/unshare/post';
import {ClaimMeterRoute} from './meters/claim/post';
import {ResetPasswordRoute} from './reset_password/post';
import {SignupRoute} from './signup/post';
import {DeleteUserRoute} from './users/:id/delete';
import {GetUserRoute} from './users/:id/get';
import {PutUserRoute} from './users/:id/put';


export class V1ApiRoutes {

  public static buildUnauthenticatedRoutes(): e.Router {

    const router = e.Router();

    router.route('/login')
    .post(new BearerTokenLogin().jsonAPI());

    router.route('/signup')
    .post(new SignupRoute().jsonAPI());

    router.route('/forgot_password')
    .post(new ForgotPasswordRoute().jsonAPI());

    router.route('/reset_password')
    .post(new ResetPasswordRoute().jsonAPI());

    return router;

  }

  public static buildBearerTokenRoutes(): e.Router {

    const router = new AuthenticatedRouter(Auth.authenticatedUser);

    router.route('/dashboard')
    .get(new GetDashboardRoute().jsonAPI());

    router.route('/alerts')
    .post(PostAlertRoute.jsonAPI());

    router.route('/alerts/:id')
    .get(GetAlertRoute.jsonAPI())
    .put(PutAlertRoute.jsonAPI())
    .delete(DeleteAlertRoute.jsonAPI());

    router.route('/data/summary')
    .get(new QuerySummaryDataRoute().jsonAPI());

    router.route('/data/barchart')
    .get(new BarChartDataRoute().jsonAPI());

    router.route('/goals')
    .get(QueryGoalsRoute.jsonAPI())
    .post(PostGoalRoute.jsonAPI());

    router.route('/goals/:id')
    .get(GetGoalRoute.jsonAPI())
    .put(PutGoalRoute.jsonAPI())
    .delete(DeleteGoalRoute.jsonAPI());

    router.route('/meters/:id/share')
    .post(new ShareMeterRoute().jsonAPI());

    router.route('/meters/:id/unshare')
    .post(new UnshareMeterRoute().jsonAPI());

    router.route('/meters/claim')
    .post(new ClaimMeterRoute().jsonAPI());

    router.route('/meters/:id')
    .get(new GetMeterRoute().jsonAPI())
    .put(PutMeterRoute.jsonAPI());

    router.route('/meters/:id/unclaim')
    .post(new UnclaimMeterRoute().jsonAPI());

    router.route('/meters/:id/get_ip')
    .get(new GetMeterIpRoute().jsonAPI());

    router.route('/users/:id')
    .get(new GetUserRoute().jsonAPI())
    .put(PutUserRoute.jsonAPI())
    .delete(DeleteUserRoute.jsonAPI());

    return router.router;

  }
}
