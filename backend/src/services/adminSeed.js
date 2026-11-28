const User = require("../models/User");

async function ensureAdminUser() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL && !ADMIN_PASSWORD) return;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Both ADMIN_EMAIL and ADMIN_PASSWORD are required to seed an admin");
  }
  if (ADMIN_PASSWORD.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email }).select("+password");
  if (existing) {
    existing.role = "admin";
    if (ADMIN_NAME) existing.name = ADMIN_NAME;
    existing.password = ADMIN_PASSWORD;
    await existing.save();
    return;
  }

  await User.create({
    name: ADMIN_NAME || "Helpdesk Admin",
    email,
    password: ADMIN_PASSWORD,
    role: "admin",
  });
}

module.exports = { ensureAdminUser };
