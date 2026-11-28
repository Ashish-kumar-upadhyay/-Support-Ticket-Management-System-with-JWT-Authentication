const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { authenticate } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { registerSchema, loginSchema } = require("../schemas");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

function issueToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

router.post(
  "/register",
  validate(registerSchema),
  asyncHandler(async (request, response) => {
    const { name, email, password } = request.validated.body;
    const user = await User.create({ name, email, password, role: "user" });
    response.status(201).json({ token: issueToken(user), user: publicUser(user) });
  }),
);

router.post(
  "/login",
  validate(loginSchema),
  asyncHandler(async (request, response) => {
    const { email, password } = request.validated.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return response.status(401).json({ message: "Email or password is incorrect" });
    }
    response.json({ token: issueToken(user), user: publicUser(user) });
  }),
);

router.get(
  "/me",
  authenticate,
  asyncHandler(async (request, response) => {
    response.json({ user: publicUser(request.user) });
  }),
);

module.exports = router;
