const { EventEmitter } = require("events");
const Activity = require("../models/Activity");

const eventBus = new EventEmitter();

const activityEvents = [
  "ticket_created",
  "ticket_updated",
  "status_changed",
  "ticket_resolved",
  "comment_added",
];

for (const eventName of activityEvents) {
  eventBus.on(eventName, async (payload) => {
    await Activity.create({
      type: eventName,
      ticket: payload.ticketId,
      actor: payload.actorId,
      details: payload.details || {},
    });
  });
}

async function publish(eventName, payload) {
  const listeners = eventBus.listeners(eventName);
  await Promise.all(listeners.map((listener) => listener(payload)));
}

module.exports = { publish };
