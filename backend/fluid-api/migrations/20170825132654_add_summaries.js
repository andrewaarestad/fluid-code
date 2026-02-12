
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


exports.up = function(knex, Promise) {
  return Promise.all([

    dropTable(knex, 'time_summaries'),


    knex.schema.createTable("hour_summaries", t => {

      t.increments("id").primary();
      t.string('readAcl');
      t.string('writeAcl');
      t.timestamps(false,true);

      t.integer("meterId").references("id").inTable("meters").onDelete("CASCADE");
      t.integer("daySummaryId").references("id").inTable("day_summaries").onDelete("CASCADE");

      t.bigInteger('timeWindow_startUnixMs').notNullable();
      t.bigInteger('timeWindow_endUnixMs').notNullable();
      t.integer('stats_flowCount').notNullable().defaultTo(0);
      t.integer('stats_accumCount').notNullable().defaultTo(0);
      t.float('accumulatorStart').notNullable();
      t.float('accumulatorEnd').notNullable();
      t.float('totalFlowGallons').notNullable().defaultTo(0);

    }),

    knex.schema.createTable("day_summaries", t => {

      t.increments("id").primary();
      t.string('readAcl');
      t.string('writeAcl');
      t.timestamps(false,true);

      t.integer("meterId").references("id").inTable("meters").onDelete("CASCADE");
      t.integer("weekSummaryId").references("id").inTable("week_summaries").onDelete("CASCADE");
      t.integer("monthSummaryId").references("id").inTable("month_summaries").onDelete("CASCADE");

      t.bigInteger('timeWindow_startUnixMs').notNullable();
      t.bigInteger('timeWindow_endUnixMs').notNullable();
      t.integer('stats_flowCount').notNullable().defaultTo(0);
      t.integer('stats_accumCount').notNullable().defaultTo(0);
      t.float('accumulatorStart').notNullable();
      t.float('accumulatorEnd').notNullable();
      t.float('totalFlowGallons').notNullable().defaultTo(0);

    }),

    knex.schema.createTable("week_summaries", t => {

      t.increments("id").primary();
      t.string('readAcl');
      t.string('writeAcl');
      t.timestamps(false,true);

      t.integer("meterId").references("id").inTable("meters").onDelete("CASCADE");
      t.integer("yearSummaryId").references("id").inTable("year_summaries").onDelete("CASCADE");

      t.bigInteger('timeWindow_startUnixMs').notNullable();
      t.bigInteger('timeWindow_endUnixMs').notNullable();
      t.integer('stats_flowCount').notNullable().defaultTo(0);
      t.integer('stats_accumCount').notNullable().defaultTo(0);
      t.float('accumulatorStart').notNullable();
      t.float('accumulatorEnd').notNullable();
      t.float('totalFlowGallons').notNullable().defaultTo(0);

    }),

    knex.schema.createTable("month_summaries", t => {

      t.increments("id").primary();
      t.string('readAcl');
      t.string('writeAcl');
      t.timestamps(false,true);

      t.integer("meterId").references("id").inTable("meters").onDelete("CASCADE");
      t.integer("yearSummaryId").references("id").inTable("year_summaries").onDelete("CASCADE");

      t.bigInteger('timeWindow_startUnixMs').notNullable();
      t.bigInteger('timeWindow_endUnixMs').notNullable();
      t.integer('stats_flowCount').notNullable().defaultTo(0);
      t.integer('stats_accumCount').notNullable().defaultTo(0);
      t.float('accumulatorStart').notNullable();
      t.float('accumulatorEnd').notNullable();
      t.float('totalFlowGallons').notNullable().defaultTo(0);

    }),

    knex.schema.createTable("year_summaries", t => {

      t.increments("id").primary();
      t.string('readAcl');
      t.string('writeAcl');
      t.timestamps(false,true);

      t.integer("meterId").references("id").inTable("meters").onDelete("CASCADE");

      t.bigInteger('timeWindow_startUnixMs').notNullable();
      t.bigInteger('timeWindow_endUnixMs').notNullable();
      t.integer('stats_flowCount').notNullable().defaultTo(0);
      t.integer('stats_accumCount').notNullable().defaultTo(0);
      t.float('accumulatorStart').notNullable();
      t.float('accumulatorEnd').notNullable();
      t.float('totalFlowGallons').notNullable().defaultTo(0);

    }),
  ])
  .then(() => {
    return Promise.all([
      createTrigger(knex, "hour_summaries"),
      createTrigger(knex, "day_summaries"),
      createTrigger(knex, "week_summaries"),
      createTrigger(knex, "month_summaries"),
      createTrigger(knex, "year_summaries")
    ])
  })
};

exports.down = function(knex, Promise) {
  return Promise.all([

    knex.schema.createTable("time_summaries", t => {

      t.increments("id").primary();
      t.string('readAcl');
      t.string('writeAcl');
      t.timestamps(false,true);

      t.integer("meterId").references("id").inTable("meters").onDelete("CASCADE");

      t.string('type').notNullable();
      t.integer('timeWindow_startUnixMs').notNullable();
      t.integer('timeWindow_endUnixMs').notNullable();
      t.integer('stats_flowCount').notNullable().defaultTo(0);
      t.integer('stats_accumCount').notNullable().defaultTo(0);
      t.float('accumulatorStart').notNullable();
      t.float('accumulatorEnd').notNullable();
      t.float('totalFlowGallons').notNullable().defaultTo(0);

    }).then(() => { return createTrigger(knex, "time_summaries")}),

    dropTable(knex, 'hour_summaries'),
    dropTable(knex, 'day_summaries'),
    dropTable(knex, 'week_summaries'),
    dropTable(knex, 'month_summaries'),
    dropTable(knex, 'year_summaries')


  ])
};

function dropTable(knex,tableName){
  return dropTrigger(knex, tableName)
  .then(() => {
    return knex.raw('DROP TABLE ' + tableName + ' CASCADE');
  })
}

