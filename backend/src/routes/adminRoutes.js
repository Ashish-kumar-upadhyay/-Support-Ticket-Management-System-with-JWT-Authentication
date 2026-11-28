const express = require("express");
const Ticket = require("../models/Ticket");
const User = require("../models/User");
const { authenticate, requireAdmin } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();
router.use(authenticate, requireAdmin);

router.get(
  "/stats",
  asyncHandler(async (_request, response) => {
    const [ticketCounts, userCount] = await Promise.all([
      Ticket.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      User.countDocuments({ role: "user" }),
    ]);
    const tickets = { total: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 };
    for (const row of ticketCounts) {
      tickets[row._id] = row.count;
      tickets.total += row.count;
    }
    response.json({ tickets, users: userCount });
  }),
);

module.exports = router;
