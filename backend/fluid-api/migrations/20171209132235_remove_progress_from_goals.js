
exports.up = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('goals', t => {
      t.dropColumn('progress_percentage');
      t.dropColumn('progress_lastUpdated');
    })
  ]);
};

exports.down = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('goals', t => {
      t.float('progress_percentage').notNullable().defaultTo(0);
      t.dateTime('progress_lastUpdated');
    })
  ]);
};


