function notFound(request, _response, next) {
  next(Object.assign(new Error(`Route not found: ${request.method} ${request.originalUrl}`), { status: 404 }));
}

function errorHandler(error, _request, response, _next) {
  if (error.name === "ValidationError") {
    return response.status(400).json({
      message: "Validation failed",
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }
  if (error.code === 11000) {
    return response.status(409).json({ message: "An account with this email already exists" });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  response.status(status).json({
    message: status >= 500 ? "Internal server error" : error.message,
  });
}

module.exports = { notFound, errorHandler };
