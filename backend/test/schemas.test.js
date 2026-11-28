const test = require("node:test");
const assert = require("node:assert/strict");
const {
  registerSchema,
  createTicketSchema,
  listSchema,
  adminUpdateSchema,
} = require("../src/schemas");

test("registration requires a name and normalizes email", () => {
  const result = registerSchema.safeParse({
    body: { name: "Alex Doe", email: "  ALEX@EXAMPLE.COM ", password: "password123" },
  });
  assert.equal(result.success, true);
  assert.equal(result.data.body.email, "alex@example.com");
  assert.equal(
    registerSchema.safeParse({
      body: { email: "alex@example.com", password: "password123" },
    }).success,
    false,
  );
});

test("ticket creation rejects invalid categories and short descriptions", () => {
  const result = createTicketSchema.safeParse({
    body: { title: "Cannot sign in", description: "Help", category: "other" },
  });
  assert.equal(result.success, false);
});

test("ticket list defaults pagination and caps page size", () => {
  const defaults = listSchema.safeParse({ query: {} });
  assert.equal(defaults.success, true);
  assert.deepEqual(defaults.data.query, { page: 1, limit: 10 });

  const tooLarge = listSchema.safeParse({ query: { limit: "101" } });
  assert.equal(tooLarge.success, false);
});

test("admin update requires at least one supported field", () => {
  assert.equal(adminUpdateSchema.safeParse({ body: {}, params: { id: "0123456789abcdef01234567" } }).success, false);
  assert.equal(
    adminUpdateSchema.safeParse({
      body: { status: "resolved" },
      params: { id: "0123456789abcdef01234567" },
    }).success,
    true,
  );
});
