
exports.up = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('alerts', t => {
      t.dropColumn('notificationEmails');
    }),
    knex.raw('ALTER TABLE alerts ADD COLUMN "notifyEmails" VARCHAR(255)[]')
  ]);
};

exports.down = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('alerts', t => {
      t.json('notificationEmails');
      t.dropColumn('notifyEmails');
    })
  ]);
};


