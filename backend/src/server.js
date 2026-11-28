require("dotenv").config();

const app = require("./app");
const connectDatabase = require("./config/database");
const { ensureAdminUser } = require("./services/adminSeed");

const port = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }
  await connectDatabase();
  await ensureAdminUser();
  app.listen(port, () => {
    console.log(`Helpdesk API listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error("Unable to start the helpdesk API:", error);
  process.exit(1);
});
