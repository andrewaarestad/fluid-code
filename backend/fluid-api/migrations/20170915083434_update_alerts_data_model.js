
exports.up = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('alerts', t => {
      t.integer('notifyEveryXSeconds').notNullable().defaultTo(24*3600);
      t.string('triggerState').notNullable().defaultTo('idle');
      t.dateTime('stateTransitionedAt_idle');
      t.dateTime('stateTransitionedAt_overThreshold');
      t.dateTime('stateTransitionedAt_triggered');
      t.float('temperatureTrigger_targetTemperature');
      t.boolean('notifyIfAbove').notNullable().defaultTo(false);
      t.integer('triggerAfterXSeconds').notNullable().defaultTo(0);

      t.dropColumn('activeSince');
      t.dropColumn('firstNoticedOverThreshold');
      t.dropColumn('lastNotificationSent');
      t.dropColumn('flowRateTrigger_notifyEveryXSeconds');
      t.dropColumn('flowRateTrigger_minimumDurationSeconds');
    })
  ]);
};

exports.down = function(knex, Promise) {
  return Promise.all([
    knex.schema.alterTable('alerts', t => {
      t.dropColumn('notifyEveryXSeconds');
      t.dropColumn('triggerState');
      t.dropColumn('stateTransitionedAt_idle');
      t.dropColumn('stateTransitionedAt_overThreshold');
      t.dropColumn('stateTransitionedAt_triggered');
      t.dropColumn('temperatureTrigger_targetTemperature');
      t.dropColumn('temperatureTrigger_notifyIfAbove');
      t.dropColumn('triggerAfterXSeconds');

      t.dateTime('activeSince');
      t.dateTime('firstNoticedOverThreshold');
      t.dateTime('lastNotificationSent');
      t.integer('flowRateTrigger_notifyEveryXSeconds');
      t.integer('flowRateTrigger_minimumDurationSeconds');
    })
  ]);
};


