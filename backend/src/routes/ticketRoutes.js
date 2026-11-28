const express = require("express");
const Ticket = require("../models/Ticket");
const Comment = require("../models/Comment");
const Activity = require("../models/Activity");
const { authenticate } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createTicketSchema,
  updateTicketSchema,
  idSchema,
  commentSchema,
  adminUpdateSchema,
  listSchema,
} = require("../schemas");
const asyncHandler = require("../utils/asyncHandler");
const { publish } = require("../services/events");

const router = express.Router();
router.use(authenticate);

function canAccessTicket(ticket, user) {
  return user.role === "admin" || String(ticket.owner._id || ticket.owner) === String(user._id);
}

async function findAccessibleTicket(id, user) {
  const ticket = await Ticket.findById(id).populate("owner", "name email");
  if (!ticket) {
    throw Object.assign(new Error("Ticket not found"), { status: 404 });
  }
  if (!canAccessTicket(ticket, user)) {
    throw Object.assign(new Error("You do not have access to this ticket"), { status: 403 });
  }
  return ticket;
}

router.get(
  "/",
  validate(listSchema),
  asyncHandler(async (request, response) => {
    const { status, priority, search, page, limit } = request.validated.query;
    const filter = {};
    if (request.user.role !== "admin") filter.owner = request.user._id;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    const safeSearch = search && search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (safeSearch) filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
    ];

    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .populate("owner", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Ticket.countDocuments(filter),
    ]);
    response.json({ tickets, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  }),
);

router.post(
  "/",
  validate(createTicketSchema),
  asyncHandler(async (request, response) => {
    const ticket = await Ticket.create({
      ...request.validated.body,
      owner: request.user._id,
    });
    await publish("ticket_created", {
      ticketId: ticket.id,
      actorId: request.user._id,
      details: { title: ticket.title },
    });
    response.status(201).json({ ticket });
  }),
);

router.get(
  "/:id",
  validate(idSchema),
  asyncHandler(async (request, response) => {
    const ticket = await findAccessibleTicket(request.validated.params.id, request.user);
    const [comments, activities] = await Promise.all([
      Comment.find({ ticket: ticket._id })
        .populate("author", "name role")
        .sort({ createdAt: 1 }),
      Activity.find({ ticket: ticket._id })
        .populate("actor", "name role")
        .sort({ createdAt: -1 })
        .limit(50),
    ]);
    response.json({ ticket, comments, activities });
  }),
);

router.patch(
  "/:id",
  validate(updateTicketSchema),
  asyncHandler(async (request, response) => {
    const ticket = await findAccessibleTicket(request.validated.params.id, request.user);
    if (request.user.role !== "admin" && ticket.status !== "open") {
      throw Object.assign(new Error("Only open tickets can be edited"), { status: 403 });
    }
    const updates = request.validated.body;
    if (request.user.role !== "admin" && "priority" in updates) {
      throw Object.assign(new Error("Only administrators can change priority"), { status: 403 });
    }
    Object.assign(ticket, updates);
    await ticket.save();
    await publish("ticket_updated", {
      ticketId: ticket.id,
      actorId: request.user._id,
      details: { fields: Object.keys(updates) },
    });
    response.json({ ticket });
  }),
);

router.delete(
  "/:id",
  validate(idSchema),
  asyncHandler(async (request, response) => {
    const ticket = await findAccessibleTicket(request.validated.params.id, request.user);
    if (request.user.role !== "admin" && ticket.status !== "open") {
      throw Object.assign(new Error("Only open tickets can be deleted"), { status: 403 });
    }

    await Promise.all([
      Comment.deleteMany({ ticket: ticket._id }),
      Activity.deleteMany({ ticket: ticket._id }),
    ]);
    await ticket.deleteOne();
    response.status(204).end();
  }),
);

router.post(
  "/:id/comments",
  validate(commentSchema),
  asyncHandler(async (request, response) => {
    const ticket = await findAccessibleTicket(request.validated.params.id, request.user);
    const comment = await Comment.create({
      ticket: ticket._id,
      author: request.user._id,
      body: request.validated.body.body,
    });
    await comment.populate("author", "name role");
    await publish("comment_added", {
      ticketId: ticket.id,
      actorId: request.user._id,
      details: { commentId: comment.id },
    });
    response.status(201).json({ comment });
  }),
);

router.patch(
  "/:id/admin",
  validate(adminUpdateSchema),
  asyncHandler(async (request, response) => {
    if (request.user.role !== "admin") {
      throw Object.assign(new Error("Admin access required"), { status: 403 });
    }
    const ticket = await findAccessibleTicket(request.validated.params.id, request.user);
    const { status, priority } = request.validated.body;
    const previousStatus = ticket.status;
    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    await ticket.save();

    const details = {};
    if (status && status !== previousStatus) {
      details.from = previousStatus;
      details.to = status;
      await publish("status_changed", {
        ticketId: ticket.id,
        actorId: request.user._id,
        details,
      });
      if (status === "resolved") {
        await publish("ticket_resolved", {
          ticketId: ticket.id,
          actorId: request.user._id,
          details: { status },
        });
      }
    }
    if (priority) {
      await publish("ticket_updated", {
        ticketId: ticket.id,
        actorId: request.user._id,
        details: { priority },
      });
    }
    response.json({ ticket });
  }),
);

router.get(
  "/:id/activities",
  validate(idSchema),
  asyncHandler(async (request, response) => {
    const ticket = await findAccessibleTicket(request.validated.params.id, request.user);
    const activities = await Activity.find({ ticket: ticket._id })
      .populate("actor", "name role")
      .sort({ createdAt: -1 })
      .limit(100);
    response.json({ activities });
  }),
);

module.exports = router;
