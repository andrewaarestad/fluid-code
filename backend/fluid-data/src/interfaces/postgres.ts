
import * as Bookshelf from 'bookshelf';
import * as Knex from 'knex';

const knexConfig = {
  client: 'postgresql',
  connection: process.env.POSTGRES_URL,
  debug: process.env.KNEX_DEBUG === 'true'
};


export class Postgres {

  public static bookshelf = Bookshelf(Knex(knexConfig));
  //public static knex = require('knex')(knexConfig);
  //public static bookshelf = require('bookshelf')(Postgres.knex);

  public static start(){

    //this.bookshelf.plugin('registry');
    // this.bookshelf.plugin(AccessControl.aclSavePlugin);
    // this.bookshelf.plugin(AccessControl.aclDestroyPlugin);
    // this.bookshelf.plugin(AccessControl.aclFetchPlugin);
    // this.bookshelf.plugin(AccessControl.aclFetchAllPlugin);

  }

}

