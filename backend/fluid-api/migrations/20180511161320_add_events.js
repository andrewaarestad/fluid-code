
function createTrigger(knex, tableName){
  return knex.raw("CREATE TRIGGER update_" + tableName + "_updated_at BEFORE UPDATE ON " + tableName + " FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();");
}

function dropTrigger(knex, tableName){
  return knex.raw("DROP TRIGGER update_" + tableName + "_updated_at ON " + tableName + ";");
}
exports.up = (knex, Promise) => {

    return Promise.all([

      knex.schema.createTable("events", t => {

        t.increments("id").primary();
        t.timestamps(false,true);

        t.integer("meterId").references("id").inTable("meters").notNullable().unique().onDelete("CASCADE");
        t.text("type").notNullable();
        t.text("payload");
        t.text("summary");

      })
    ])
    .then(() => {
      return Promise.all([
        createTrigger(knex, "events")
      ])
    })
};

exports.down = (knex, Promise) => {
  return Promise.all([
    dropTable(knex, "events")
  ])
};

function dropTable(knex,tableName){
  return dropTrigger(knex, tableName)
  .then(() => {
    return knex.raw('DROP TABLE ' + tableName + ' CASCADE');
  })
}
