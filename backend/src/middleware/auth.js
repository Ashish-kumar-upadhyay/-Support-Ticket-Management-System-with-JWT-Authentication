const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function authenticate(request, _response, next) {
  try {
    const header = request.headers.authorization;
    const token = header && header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      return next(Object.assign(new Error("Authentication required"), { status: 401 }));
    }
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select("_id name email role");
    if (!user) {
      return next(Object.assign(new Error("Account no longer exists"), { status: 401 }));
    }
    request.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      error.status = 401;
      error.message = "Invalid or expired token";
    }
    next(error);
  }
}

function requireAdmin(request, _response, next) {
  if (request.user.role !== "admin") {
    return next(Object.assign(new Error("Admin access required"), { status: 403 }));
  }
  next();
}

module.exports = { authenticate, requireAdmin };
