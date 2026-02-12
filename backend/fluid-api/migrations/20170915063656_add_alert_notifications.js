
const autoUpdateSQL = "CREATE OR REPLACE FUNCTION update_updated_at_column()\n RETURNS TRIGGER AS $$ \nBEGIN \n   IF row(NEW.*) IS DISTINCT FROM row(OLD.*) THEN\n      NEW.updated_at = now();\n      RETURN NEW;\n   ELSE\n      RETURN OLD;\n   END IF;\nEND;\n$$ language 'plpgsql';";

//var trigFunc = "CREATE FUNCTION incOrDec() RETURNS trigger AS $$ \nBEGIN \n UPDATE users SET karma = karma+NEW.likes-OLD.likes WHERE id = NEW.user_id; \nRETURN NULL; \n END; \n $$ LANGUAGE plpgsql;";

//const addTrig = "CREATE TRIGGER update_users_modtime BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE  update_updated_at_column();";

function createTrigger(knex, tableName){
  return knex.raw("CREATE TRIGGER update_" + tableName + "_updated_at BEFORE UPDATE ON " + tableName + " FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();");
}

function dropTrigger(knex, tableName){
  return knex.raw("DROP TRIGGER update_" + tableName + "_updated_at ON " + tableName + ";");
}
const dropFunction = "DROP FUNCTION update_updated_at_column();";

exports.up = (knex, Promise) => {

  return knex.raw(autoUpdateSQL)
  .then(() => {
    return Promise.all([

      knex.schema.createTable("alert_notifications", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false, true);
        t.boolean('deleted').notNullable().defaultTo(false);

        t.integer("userId").references("id").inTable("users").notNullable().onDelete("CASCADE");
        t.integer("alertId").references("id").inTable("alerts").notNullable().onDelete("CASCADE");
        t.datetime("alertSentAt");
        t.float("currentValue");

      })
    ])
    .then(() => {
      return Promise.all([
        createTrigger(knex, "alert_notifications")
      ])
    })

  });


};



exports.down = (knex, Promise) => {
  return Promise.all([
    dropTable(knex, "alert_notifications")
  ])
};

function dropTable(knex,tableName){
  return dropTrigger(knex, tableName)
  .then(() => {
    return knex.raw('DROP TABLE ' + tableName + ' CASCADE');
  })
}



