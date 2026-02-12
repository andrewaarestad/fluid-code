import {IAuthRequest} from '../auth/auth';
import {Company} from '../models/postgres/company';

export class UsersQueries {

  public static queryUsersWithMeters(req: IAuthRequest) {

    console.log('Fetching users');

    // let users: Collection<User>;
    // let companies: Collection<Company>;
    //
    // return User.where<User>({}).fetchAllForUser(req.user, {
    //   withRelated: [
    //     User.relationships.companies + '.' + Company.relationships.meters
    //   ]
    // })
    // .then(u => {
    //   users = u;
    //   console.log('Query fetched ' + users.length + ' users.');
    //
    //
    //   return new Company({}).query(qb => {
    //     qb.whereIn('userId', users.map(user => user.id));
    //   }).fetchAllForUser(req.user);
    //
    // })
    // .then(c => {
    //   companies = c;
    //
    //   return new Meter({}).query(qb => {
    //     qb.whereIn('companyId', companies.map(company => company.id));
    //   }).fetchAllForUser(req.user);
    //
    // })

    const start = new Date();


    return Company.where<Company>({}).fetchAllForUser(req.user, {
      withRelated: [
        Company.relationships.owner,
        Company.relationships.meters
      ]
    })

    .then(companies => {

      const end = new Date();
      const elapsed = (end.getTime() - start.getTime());

      console.log('users query done in ' + elapsed + ' ms.');

      let users: Array<any> = companies.map(company => {
        const userJson = company.loadedOwner.toJSON();

        userJson.meters = company.loadedMeters.toJSON();

        return userJson;

      });

      // let usersJson = users.map(user => user.toJSON());
      // let usersJsonDTO: Array<any> = [];
      //
      //
      // usersJson.forEach(userJson => {
      //
      // });
      //
      //
      // usersJson.forEach(userJson => {
      //   let loadedCompanies = userJson.companies;
      //
      //   delete userJson.companies;
      //
      //   let companyMeters: Array<any> = [];
      //   if (loadedCompanies) {
      //     loadedCompanies.forEach((company: any) => {
      //       company.meters.forEach((meter: any) => {
      //         companyMeters.push(meter);
      //       });
      //     });
      //   }
      //
      //   userJson.meters = companyMeters;
      //
      //   usersJsonDTO.push(userJson);
      // });

      const elapsed2 = new Date().getTime() - end.getTime();

      console.log('post-processed in ' + elapsed2 + ' ms.');

      return Promise.resolve(users);
    });

  }

}
