function validate(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse({
      body: request.body,
      query: request.query,
      params: request.params,
    });
    if (!result.success) {
      return next(
        Object.assign(new Error(result.error.issues.map((issue) => issue.message).join(", ")), {
          status: 400,
        }),
      );
    }
    request.validated = result.data;
    next();
  };
}

module.exports = validate;
