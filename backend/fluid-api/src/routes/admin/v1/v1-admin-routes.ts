import e = require('express');
import {Auth} from '../../../auth/auth';
import {AuthenticatedRouter} from '../../../server/authenticated-router';
import {GetMeterRoute} from '../../api/v1/meters/:id/get';
import {MeterOnlineRoute} from '../../api/v1/meters/:id/online/get';
import {DeleteUserRoute} from '../../api/v1/users/:id/delete';
import {GetUserRoute} from '../../api/v1/users/:id/get';
import {PutUserRoute} from '../../api/v1/users/:id/put';
import {DeleteAdminRoute} from './admins/:id/delete';
import {GetAdminRoute} from './admins/:id/get';
import {QueryAdminsRoute} from './admins/get';
import {PostAdminRoute} from './admins/post';
import {AdminBootstrapQueryRoute} from './bootstrap/admins/get';
import {AdminBootstrapPostRoute} from './bootstrap/admins/post';
import {BootstrapRoute} from './bootstrap/post';
import {DeleteClientRoute} from './clients/:id/delete';
import {GetClientRoute} from './clients/:id/get';
import {PutClientRoute} from './clients/:id/put';
import {QueryClientsRoute} from './clients/get';
import {PostClientRoute} from './clients/post';
import {QueryDataDownloadController} from './data/download/get';
import {QueryDataRoute} from './data/raw/get';
import {PutFirmwareFpgaImageRoute} from './firmware_fpga_images/:id/put';
import {PostFirmwareFpgaImageRoute} from './firmware_fpga_images/post';
import {PutFirmwareFpgaSrecRoute} from './firmware_fpga_srecs/:id/put';
import {PostFirmwareFpgaSrecRoute} from './firmware_fpga_srecs/post';
import {QueryMetersRoute} from './meters/get';
import {QueryUsersRoute} from './users/get';

export class V1AdminRoutes {

  public static buildUnauthenticatedRoutes(): e.Router {
    const router = e.Router();

    router.route('/data/download.csv')
    .get(new QueryDataDownloadController().csvFile());

    return router;
  }

  public static buildBearerTokenRoutes(): e.Router {

    const router = new AuthenticatedRouter(Auth.adminUser);

    router.route('/admins')
    .post(PostAdminRoute.jsonAPI())
    .get(QueryAdminsRoute.jsonAPI());

    router.route('/admins/:id')
    .get(GetAdminRoute.jsonAPI())
    .delete(DeleteAdminRoute.jsonAPI());

    router.route('/clients')
    .get(QueryClientsRoute.jsonAPI())
    .post(PostClientRoute.jsonAPI());

    router.route('/clients/:id')
    .get(GetClientRoute.jsonAPI())
    .put(PutClientRoute.jsonAPI())
    .delete(DeleteClientRoute.jsonAPI());

    router.route('/data/raw')
    .get(new QueryDataRoute().jsonAPI());

    router.route('/data/raw.csv')
    .get(new QueryDataRoute().csvFile());

    router.route('/firmware_fpga_images')
    .post(PostFirmwareFpgaImageRoute.jsonAPI());

    router.route('/firmware_fpga_images/:id')
    .put(PutFirmwareFpgaImageRoute.jsonAPI());

    router.route('/firmware_fpga_srecs')
    .post(PostFirmwareFpgaSrecRoute.jsonAPI());

    router.route('/firmware_fpga_srecs/:id')
    .put(PutFirmwareFpgaSrecRoute.jsonAPI());

    router.route('/meters')
    .get(QueryMetersRoute.jsonAPI());

    router.route('/meters/:id')
    .get(new GetMeterRoute().jsonAPI());

    router.route('/meters/:id/online')
    .get(new MeterOnlineRoute().jsonAPI());

    router.route('/users')
    .get(new QueryUsersRoute().jsonAPI());

    router.route('/users/:id')
    .get(new GetUserRoute().jsonAPI())
    .put(PutUserRoute.jsonAPI())
    .delete(DeleteUserRoute.jsonAPI());

    return router.router;

  }

  public static buildBootstrapRoutes(): e.Router {
    const router = e.Router();

    router.route('/bootstrap/admins')
    .post(new AdminBootstrapPostRoute().jsonAPI())
    .get(new AdminBootstrapQueryRoute().jsonAPI());


    router.route('/bootstrap')
    .post(new BootstrapRoute().jsonAPI());

    return router;

  }
}
