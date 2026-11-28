const test = require("node:test");
const assert = require("node:assert/strict");

process.env.CLIENT_URL = "http://localhost:5173";
const app = require("../src/app");

test("CORS allows local and deployed frontend origins", async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));

  const address = server.address();
  const url = `http://127.0.0.1:${address.port}/api/auth/login`;

  for (const origin of [
    "http://localhost:5173",
    "https://frontend-dsfu.vercel.app",
  ]) {
    const response = await fetch(url, {
      method: "OPTIONS",
      headers: {
        Origin: origin,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type",
      },
    });

    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
  }
});
