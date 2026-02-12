
exports.up = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('firmware', t => {
      t.string('md5').notNullable();
      t.integer('size').notNullable();
    })
  ]);
};

exports.down = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('firmware', t => {
      t.dropColumn('md5');
      t.dropColumn('size');
    })
  ]);
};


