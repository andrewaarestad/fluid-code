
import {Response} from 'express';
import {IUserRequest} from '../../auth/IUserRequest';
import {Company} from '../../models/database/company';
import {Meter} from '../../models/database/meter';
import {HourSummary} from '../../models/database/summaries/hour-summary';
import {User} from '../../models/database/user';

export class DashboardController {

  public static LandingPage(req: IUserRequest, res: Response){
    res.render('landing-page', {user: req.user});
  }

  public static MetersPage(req: IUserRequest, res: Response){
    Meter.where<Meter>({}).fetchAllForUser(req.user,{
      withRelated: [
        Meter.relationships.company + '.' + Company.relationships.owner
      ]
    })
    .then(meters => {
      res.render('meters', {user: req.user, meters});
    })
    .catch(err => {
      res.render('500', {error: err});
    });
  }

  public static UsersPage(req: IUserRequest, res: Response){
    User.where<User>({}).fetchAllForUser(req.user)
    .then(users => {
      res.render('users', {user: req.user, users});
    })
    .catch(err => {
      res.render('500', {error: err});
    });
  }


  public static MeterPage(req: IUserRequest, res: Response) {
    let meter: Meter;
    Meter.where<Meter>({id: req.params.meter_id}).fetchForUser(req.user)
    .then(m => {
      meter = m;

      return new HourSummary({}).query(qb => {
        qb.where('meterId', meter.id);
        qb.orderBy('timeWindow_startUnixMs', 'DESC');
        qb.limit(24);
      }).fetchAllForUser(req.user);

    })
    .then(hourSummaries => {

      if (meter){
        res.render('meter', {user: req.user, meter, hourSummaries: hourSummaries || []});
      } else {
        res.render('404');
      }
    });
  }

  public static UserPage(req: IUserRequest, res: Response){
    User.where<User>({id: req.params.user_id}).fetchForUser(req.user)
    .then(user => {
      if (user){
        res.render('user', {user: req.user, targetUser: user});
      } else {
        res.render('404');
      }
    });
  }


}
