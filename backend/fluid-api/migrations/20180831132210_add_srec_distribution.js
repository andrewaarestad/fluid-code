const Schemas = require('ts-postgres-model').Schemas;

exports.up = function(knex, Promise) {

  return Promise.all([
    Schemas.createStandardTable(knex, 'firmware_fpga_images', t => {

      t.integer('version').notNullable().unique();
      t.text('storageKey').notNullable();
      t.string('name');
      t.text('notes');
      t.string('md5').notNullable();
      t.integer('numBytes').notNullable();
      t.boolean('released').notNullable().defaultTo(false);

    }),

    Schemas.createStandardTable(knex, 'firmware_fpga_srecs', t => {

      t.integer('version').notNullable().unique();
      t.text('storageKey').notNullable();
      t.string('name');
      t.text('notes');
      t.string('md5').notNullable();
      t.integer('numBytes').notNullable();
      t.boolean('released').notNullable().defaultTo(false);

    }),
    Schemas.dropTableCascade(knex, 'firmware')
  ])



};

exports.down = function(knex, Promise) {

  return Promise.all([
    Schemas.dropTableCascade(knex, 'firmware_fpga_images'),
    Schemas.dropTableCascade(knex, 'firmware_fpga_srecs'),

    Schemas.createStandardTable(knex, 'firmware', t => {

      t.integer('version').notNullable().unique();
      t.text('storageKey').notNullable();
      t.string('name');
      t.text('notes');
      t.string('md5').notNullable();
      t.integer('numBytes').notNullable();
      t.boolean('released').notNullable().defaultTo(false);

    })
  ])
};
