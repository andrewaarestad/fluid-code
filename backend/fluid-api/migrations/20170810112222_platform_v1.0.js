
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

      knex.schema.createTable("admins", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);
        t.boolean('deleted').notNullable().defaultTo(false);

        t.integer("userId").references("id").inTable("users").notNullable().unique().onDelete("CASCADE");

      }),


      knex.schema.createTable("alerts", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);

        t.integer("userId").references("id").inTable("users").notNullable().onDelete("CASCADE");
        t.integer("meterId").references("id").inTable("meters").notNullable().onDelete("CASCADE");

        t.string('name');
        t.boolean('enabled').notNullable().defaultTo(false);
        t.dateTime('activeSince');
        t.dateTime('firstNoticedOverThreshold');
        t.dateTime('lastNotificationSent');
        t.float('flowRateTrigger_minimumRate');
        t.float('flowRateTrigger_minimumDurationSeconds');
        t.float('flowRateTrigger_notifyEveryXSeconds');
        t.json('notificationEmails');
      }),


      knex.schema.createTable('clients', t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);

        t.string('name').notNullable();
        t.string('key').notNullable().unique();
        t.string('secret').notNullable().unique();
        t.boolean('enabled').notNullable().defaultTo(true);
        t.string('type').notNullable();

      }),


      knex.schema.createTable("companies", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);
        t.boolean('deleted').notNullable().defaultTo(false);

        t.integer("userId").references("id").inTable("users").onDelete("SET NULL");

        t.string("name");
      }),



      knex.schema.createTable("forgot_password_tokens", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);

        t.integer("userId").references("id").inTable("users").notNullable().onDelete("CASCADE");

        t.string("value").notNullable();
        t.dateTime("expirationDate").notNullable();
        t.dateTime("usedAt");

      }),


      knex.schema.createTable('goals', t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);

        t.integer("userId").references("id").inTable("users").notNullable().onDelete("CASCADE");
        t.integer("meterId").references("id").inTable("meters").notNullable().onDelete("CASCADE");

        t.string('name').notNullable().defaultTo("New Goal");
        t.string('timePeriod').notNullable();
        t.float('target').notNullable().defaultTo(0);
        t.float('progress_percentage').notNullable().defaultTo(0);
        t.dateTime('progress_lastUpdated');

      }),

      knex.schema.createTable("locations", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);
        t.boolean('deleted').notNullable().defaultTo(false);

        t.string('name');

        t.integer("companyId").references("id").inTable("companies").notNullable().onDelete("CASCADE");
      }),

      knex.schema.createTable("memberships", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);
        t.boolean('deleted').notNullable().defaultTo(false);

        t.integer("userId").references("id").inTable("users").notNullable().onDelete("CASCADE");
        t.integer("companyId").references("id").inTable("companies").notNullable().onDelete("CASCADE");
      }),

      knex.schema.createTable("meter_shares", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);

        t.integer("userId").references("id").inTable("users").notNullable().onDelete("CASCADE");
        t.integer("meterId").references("id").inTable("meters").notNullable().onDelete("CASCADE");

      }),

      knex.schema.createTable("meters", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);
        t.boolean('deleted').notNullable().defaultTo(false);

        t.integer("companyId").references("id").inTable("companies").onDelete("SET NULL");
        t.integer("locationId").references("id").inTable("locations").onDelete("SET NULL");

        t.string('name');
        t.string('particleId').notNullable().unique();
        t.dateTime('lastSeenOnline');
        t.float('ultrasonicSignalStrength');
        t.integer('error');
        t.float('costPerGallonUSD');

      }),


      knex.schema.createTable("task_executions", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);

        t.string("type").notNullable();
        t.dateTime('startTimestamp');
        t.dateTime('finishTimestamp');
        t.float('durationMs');
        t.integer('kueId');
        t.string('error');
        t.string('stack');

      }),


      knex.schema.createTable("time_summaries", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);

        t.integer("meterId").references("id").inTable("meters").onDelete("SET NULL");

        t.string('type').notNullable();
        t.integer('timeWindow_startUnixMs').notNullable();
        t.integer('timeWindow_endUnixMs').notNullable();
        t.integer('stats_flowCount').notNullable().defaultTo(0);
        t.integer('stats_accumCount').notNullable().defaultTo(0);
        t.float('accumulatorStart').notNullable();
        t.float('accumulatorEnd').notNullable();
        t.float('totalFlowGallons').notNullable().defaultTo(0);

      }),


      knex.schema.createTable("tokens", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);

        t.integer("userId").references("id").inTable("users").notNullable().onDelete("CASCADE");
        t.integer("clientId").references("id").inTable("clients").notNullable().onDelete("CASCADE");

        t.string("value").notNullable().unique();
      }),

      knex.schema.createTable("users", t => {

        t.increments("id").primary();
        t.string('readAcl');
        t.string('writeAcl');
        t.timestamps(false,true);
        t.boolean('deleted').notNullable().defaultTo(false);

        t.string("email").notNullable().unique();
        t.string("password").notNullable();
        t.string('apiKey').notNullable().unique();
        t.string("firstName");
        t.string("lastName");
        t.string("phoneNumber");
        t.string("photoUrl");
        t.boolean('notifications_email').notNullable().defaultTo(true);
        t.boolean('notifications_push').notNullable().defaultTo(true);
      })
    ])
    .then(() => {
      return Promise.all([
        createTrigger(knex, "admins"),
        createTrigger(knex, "alerts"),
        createTrigger(knex, "clients"),
        createTrigger(knex, "goals"),
        createTrigger(knex, "companies"),
        createTrigger(knex, "forgot_password_tokens"),
        createTrigger(knex, "locations"),
        createTrigger(knex, "memberships"),
        createTrigger(knex, "meters"),
        createTrigger(knex, "meter_shares"),
        createTrigger(knex, "task_executions"),
        createTrigger(knex, "time_summaries"),
        createTrigger(knex, "tokens"),
        createTrigger(knex, "users")
      ])
    })
  })
};

exports.down = (knex, Promise) => {
  return Promise.all([
    dropTable(knex, "admins"),
    dropTable(knex, "alerts"),
    dropTable(knex, "clients"),
    dropTable(knex, "goals"),
    dropTable(knex, "companies"),
    dropTable(knex, "forgot_password_tokens"),
    dropTable(knex, "locations"),
    dropTable(knex, "memberships"),
    dropTable(knex, "meters"),
    dropTable(knex, "meter_shares"),
    dropTable(knex, "task_executions"),
    dropTable(knex, "time_summaries"),
    dropTable(knex, "tokens"),
    dropTable(knex, "users")
  ])
};

function dropTable(knex,tableName){
  return dropTrigger(knex, tableName)
  .then(() => {
    return knex.raw('DROP TABLE ' + tableName + ' CASCADE');
  })
}
