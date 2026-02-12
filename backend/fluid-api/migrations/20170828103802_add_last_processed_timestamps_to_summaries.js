
exports.up = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('year_summaries', t => {
      t.bigInteger('lastProcessedDataTimestampUnixMs');
    }),
    knex.schema.alterTable('month_summaries', t => {
      t.bigInteger('lastProcessedDataTimestampUnixMs');
    }),
    knex.schema.alterTable('week_summaries', t => {
      t.bigInteger('lastProcessedDataTimestampUnixMs');
    }),
    knex.schema.alterTable('day_summaries', t => {
      t.bigInteger('lastProcessedDataTimestampUnixMs');
    }),
    knex.schema.alterTable('hour_summaries', t => {
      t.bigInteger('lastProcessedDataTimestampUnixMs');
    })
  ]);
};

exports.down = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('year_summaries', t => {
      t.dropColumn('lastProcessedDataTimestampUnixMs');
    }),
    knex.schema.alterTable('month_summaries', t => {
      t.dropColumn('lastProcessedDataTimestampUnixMs');
    }),
    knex.schema.alterTable('week_summaries', t => {
      t.dropColumn('lastProcessedDataTimestampUnixMs');
    }),
    knex.schema.alterTable('day_summaries', t => {
      t.dropColumn('lastProcessedDataTimestampUnixMs');
    }),
    knex.schema.alterTable('hour_summaries', t => {
      t.dropColumn('lastProcessedDataTimestampUnixMs');
    })
  ]);
};
