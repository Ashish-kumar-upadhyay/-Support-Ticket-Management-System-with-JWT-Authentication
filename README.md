# Relay Mini Helpdesk

A full-stack support ticket system with a REST API, MongoDB persistence, JWT authentication, user/admin roles, comments, and an event-driven activity log. The React interface and Express API are in separate folders.

## Requirements

- Node.js 18+
- MongoDB (local or hosted, such as MongoDB Atlas)

## Run locally

1. Start MongoDB, or create a MongoDB Atlas connection string.
2. In `backend`, copy `.env.example` to `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. Set the optional `ADMIN_EMAIL` and `ADMIN_PASSWORD` to seed an administrator.
3. In a terminal:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

4. In a second terminal:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

5. Open the Vite URL (normally `http://localhost:5173`). Configure `CLIENT_URL` in the backend if the frontend uses a different origin. Multiple allowed origins can be comma-separated.

The admin seed runs when the API starts. Registration always creates a regular user; it cannot assign the admin role.

Run backend validation tests with `cd backend; npm test`.

## Technologies and structure

- **Backend:** Node.js, Express, Mongoose, Zod, bcrypt, JWT, Helmet, and express-rate-limit.
- **Database:** MongoDB collections for users, tickets, comments, and activities.
- **Frontend:** React 18, Vite, and Lucide icons.
- `backend/src/routes` contains API endpoints; `models` defines MongoDB documents; `middleware` handles authentication, validation, and errors; `services/events.js` records application events.
- `frontend/src` contains the responsive React application.

## Data model

- **User:** name, unique normalized email, password hash, and `user`/`admin` role.
- **Ticket:** title, description, category, priority, status, owner reference, and timestamps. Indexes support user ticket history and admin status/priority filtering.
- **Comment:** ticket and author references, body, and timestamps.
- **Activity:** ticket and actor references, event type, event details, and timestamp. Ticket create/update, status changes, resolution, and comments are recorded.

Passwords use bcrypt hashing. API calls require a signed JWT in `Authorization: Bearer <token>`. Users can access their own tickets; admins can access all tickets and update status/priority. Users can edit or delete only their open tickets. Public registration never accepts a role.

## API reference

All paths are prefixed with `/api`. JSON request bodies are expected. Except for health and auth routes, endpoints require a bearer token.

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Health check |
| POST | `/auth/register` | Public | Register a regular user (`name`, `email`, `password`) |
| POST | `/auth/login` | Public | Log in (`email`, `password`) |
| GET | `/auth/me` | Authenticated | Current user |
| GET | `/tickets` | Authenticated | List own tickets, or all tickets for an admin; supports `status`, `priority`, `search`, `page`, `limit` |
| POST | `/tickets` | Authenticated | Create a ticket (`title`, `description`, `category`, optional `priority`) |
| GET | `/tickets/:id` | Owner or admin | Ticket, comments, and recent activity |
| PATCH | `/tickets/:id` | Owner or admin | Edit ticket details; users can edit only while open |
| DELETE | `/tickets/:id` | Owner or admin | Delete an open ticket (and its comments/activity); admins may delete any |
| POST | `/tickets/:id/comments` | Owner or admin | Add a comment (`body`) |
| PATCH | `/tickets/:id/admin` | Admin | Update `status` and/or `priority` |
| GET | `/tickets/:id/activities` | Owner or admin | Ticket activity history |
| GET | `/admin/stats` | Admin | Ticket counts by status and user count |

Ticket categories: `technical`, `billing`, `account`, `general`. Priorities: `low`, `medium`, `high`, `urgent`. Statuses: `open`, `in_progress`, `resolved`, `closed`.

## Configuration

Backend settings are in `backend/.env`; `CLIENT_URL` accepts a comma-separated list of allowed frontend origins. The deployed frontend at `https://frontend-dsfu.vercel.app` is also allowed. The frontend API origin can be set with `frontend/.env` as `VITE_API_URL` (defaults to `http://localhost:5000/api`). See each `.env.example`.

## Production notes

Use a unique, high-entropy JWT secret; restrict CORS to the deployed frontend origin; use HTTPS; and keep `.env` files out of source control. The included event workflow persists activity entries in MongoDB; it is intended as a lightweight in-process implementation, not a distributed message queue.
