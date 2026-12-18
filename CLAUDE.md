# Help Desk Ticket System

A simple full stack app where users raise support tickets and admins manage them.

**Current status:** Phases 1 to 6 done and tested (live on Render and Vercel). Phase 7 code written; waiting for the user to test it. (Update this line after each phase.)

## 1. Rules

### Features

- Roles: `user` and `admin`
- User: register/login, create tickets, see only their own tickets, add comments
- Admin: see all tickets, change status (Open, In Progress, Resolved) and priority, reply, view dashboard counts
- Search, status filter and pagination
- Last phase: email the user when their ticket status changes

### Tech stack

- MERN monorepo: `/server` and `/client`, each with its own `package.json`
- Server: Node + Express + MongoDB/Mongoose, JavaScript (ES modules, `import`/`export`)
- Client: React + Vite + TypeScript + Bootstrap 5
- Hosting: backend on Render, frontend on Vercel, database on MongoDB Atlas
- Email: Brevo HTTP API, **not SMTP**
- Use only free/open-source npm packages

### Secrets

- Use `.env` for all secrets, never hardcode them
- Keep a `.env.example` (names only, no real values) in both `/server` and `/client`
- `.env` must be in `.gitignore` before any `.env` file is created
- Anything starting with `VITE_` is visible in the browser, so never put a secret there

### Way of working

- Do one phase at a time. **Stop and wait for the user's confirmation before the next phase.**
- The user is a frontend developer learning backend. After each task, explain what was done in simple English, and explain each new backend term the first time it appears.
- Do not add features or packages that are not in this plan without asking
- Run the phase's tests before saying it is done, and report any failure honestly

### Code and security

- Clean structure: routes, controllers, models, middleware, utils
- Routes only map URLs to controllers; logic lives in controllers
- Hash passwords with bcrypt; never return the password in a response
- Register always creates a `user`; ignore any `role` sent by the client. The first admin is created with a seed script.
- Check permissions on the server. Hiding a button in React is not security.
- If a user asks for someone else's ticket, return `404`, so they cannot tell that it exists
- Validate all input, and escape search text before using it in a regex

## 2. Folder structure

Files are added in the phase that needs them.

```
help-desk/
├── CLAUDE.md
├── README.md
├── .gitignore
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js            # connects to the DB, starts the server
│       ├── app.js               # Express setup: middleware and routes
│       ├── config/db.js         # MongoDB connection
│       ├── models/              # User.js, Ticket.js, Comment.js
│       ├── routes/              # auth, ticket, dashboard
│       ├── controllers/         # auth, ticket, comment, dashboard
│       ├── middleware/          # auth.js, validate.js, errorHandler.js
│       ├── utils/               # generateToken.js, escapeRegex.js, getPagination.js, sendEmail.js, statusEmail.js, ...
│       └── scripts/             # seedAdmin.js, sampleTickets.js (test data)
└── client/
    ├── .env.example
    ├── vercel.json              # makes page refresh work on Vercel
    ├── package.json
    └── src/
        ├── main.tsx
        ├── App.tsx              # page routes
        ├── api/                 # axios setup and API functions
        ├── context/             # AuthContext.tsx
        ├── components/          # Navbar, ProtectedRoute, badges, Pagination, WakeUpNotice
        ├── pages/               # Login, Register, Tickets, NewTicket, TicketDetail, Dashboard
        └── types/               # shared TypeScript types
```

### Main packages

- Server: `express`, `mongoose`, `dotenv`, `cors`, `helmet`, `bcryptjs`, `jsonwebtoken`, `express-validator`, `express-rate-limit`, and `nodemon` (dev only)
- Client: `react-router-dom`, `axios`, `bootstrap`
- Brevo needs no package: use Node's built-in `fetch`

### Environment variables

| Where  | Name                                             | Purpose                                       |
| ------ | ------------------------------------------------ | --------------------------------------------- |
| server | `PORT`                                           | Local port, e.g. 5050 (Render sets its own)   |
| server | `MONGO_URI`                                      | Atlas connection string                       |
| server | `JWT_SECRET`                                     | Long random string used to sign login tokens  |
| server | `JWT_EXPIRES_IN`                                 | e.g. `7d`                                     |
| server | `CLIENT_URL`                                     | Frontend URL allowed by CORS                  |
| server | `TRUST_PROXY_HOPS`                               | Proxies in front: empty locally, 3 on Render  |
| server | `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`    | Used only by the seed script                  |
| server | `BREVO_API_KEY`, `EMAIL_FROM`, `EMAIL_FROM_NAME` | Phase 7 only                                  |
| client | `VITE_API_URL`                                   | Backend URL, e.g. `http://localhost:5050/api` |

## 3. Database models

All models use `timestamps: true`, which adds `createdAt` and `updatedAt`.

**User**

| Field    | Type   | Notes                                                      |
| -------- | ------ | ---------------------------------------------------------- |
| name     | String | required                                                   |
| email    | String | required, unique, lowercase                                |
| password | String | required, min 8 characters, stored hashed, `select: false` |
| role     | String | `user` or `admin`, default `user`                          |

**Ticket**

| Field       | Type            | Notes                                                                  |
| ----------- | --------------- | ---------------------------------------------------------------------- |
| title       | String          | required, max 120                                                      |
| description | String          | required, max 2000                                                     |
| status      | String          | `Open`, `In Progress`, `Resolved`; default `Open`                      |
| priority    | String          | `Low`, `Medium`, `High`; default `Medium`; only an admin can change it |
| createdBy   | ObjectId → User | required                                                               |

Indexes: `{ createdBy, createdAt }` and `{ status, createdAt }`, for faster lists.

**Comment** (an admin reply is a comment written by an admin)

| Field   | Type              | Notes              |
| ------- | ----------------- | ------------------ |
| ticket  | ObjectId → Ticket | required, indexed  |
| author  | ObjectId → User   | required           |
| message | String            | required, max 1000 |

Relationships: one User has many Tickets; one Ticket has many Comments.

## 4. API list

Base path: `/api`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Path                    | Access         | Purpose                                           |
| ------ | ----------------------- | -------------- | ------------------------------------------------- |
| GET    | `/health`               | Public         | Check that the server is running                  |
| POST   | `/auth/register`        | Public         | Create a user account, returns token and user     |
| POST   | `/auth/login`           | Public         | Log in, returns token and user                    |
| GET    | `/auth/me`              | Logged in      | Get the current user                              |
| POST   | `/tickets`              | User           | Create a ticket                                   |
| GET    | `/tickets`              | Logged in      | User: own tickets. Admin: all tickets.            |
| GET    | `/tickets/:id`          | Owner or admin | One ticket                                        |
| PATCH  | `/tickets/:id`          | Admin          | Change `status` and/or `priority`                 |
| GET    | `/tickets/:id/comments` | Owner or admin | List comments                                     |
| POST   | `/tickets/:id/comments` | Owner or admin | Add a comment or reply                            |
| GET    | `/dashboard`            | Admin          | Total tickets, plus counts by status and priority |

**List query:** `GET /tickets?search=printer&status=Open&page=1&limit=5`

- `search` looks in title and description; `limit` is 5 by default and at most 50; newest first
- Response: `{ "tickets": [], "page": 1, "totalPages": 5, "total": 25 }`

**Errors:** always `{ "message": "..." }`, with an optional `errors` list for form fields.
Codes: `400` bad input, `401` not logged in, `403` wrong role, `404` not found, `409` email already used, `429` too many attempts, `500` server error.

## 5. Build phases

Test APIs with Postman or the Thunder Client extension in VS Code.

### Phase 1: Project setup

Build: `.gitignore`, both apps, `.env.example` files, Atlas connection, `/api/health`, error handler, a client page that calls the health API.
Needs from the user: a free Atlas cluster and its connection string in `server/.env`.

Test:

- [ ] `npm run dev` in `/server` prints "MongoDB connected"
- [ ] `GET /api/health` returns `200`
- [ ] `npm run dev` in `/client` shows a Bootstrap-styled page saying the API is connected
- [ ] `git status` does not list any `.env` file

### Phase 2: Register and login

Build: User model, auth APIs, auth and role middleware, login rate limit, admin seed script; login and register pages, AuthContext, protected pages, logout.

Test:

- [ ] Register, log out, log in, and refresh: still logged in
- [ ] Wrong password gives `401`; a used email gives `409`
- [ ] `/auth/me` without a token gives `401`
- [ ] Registering with `"role": "admin"` still creates a `user`
- [ ] `npm run seed:admin` creates an admin who can log in
- [ ] In Atlas, the stored password is a hash

### Phase 3: Tickets and comments (user side)

Build: Ticket and Comment models, create/list/detail APIs, comment APIs; ticket list, new ticket and ticket detail pages.

Test:

- [ ] Create a ticket: it appears with status Open and priority Medium
- [ ] An empty title shows a validation error
- [ ] Add a comment and refresh: it is still there
- [ ] User B does not see user A's ticket, and opening or commenting on it by ID gives `404`

### Phase 4: Admin features

Build: update ticket API, dashboard API; admin view of all tickets, status and priority controls, replies, dashboard page.

Test:

- [ ] Admin sees tickets from all users and can reply
- [ ] Admin changes status and priority; the user sees the change
- [ ] Dashboard counts match the real tickets
- [ ] A normal user calling `PATCH /tickets/:id` or `GET /dashboard` gets `403`
- [ ] An invalid status gives `400`

### Phase 5: Search, filter and pagination

Build: query options on `GET /tickets`; search box, status dropdown and page buttons.

Test (with at least 12 tickets):

- [ ] Search, filter, and both together return the right tickets
- [ ] Page 2 shows the next tickets; changing a filter returns to page 1
- [ ] Searching `(` or `.*` does not cause an error
- [ ] A user's search never returns another user's tickets
- [ ] No results shows a friendly message

### Phase 6: Deploy

Build: production settings, `vercel.json`, README setup steps.
Render: root directory `server`. Vercel: root directory `client`. Environment variables are set in each dashboard.
Needs from the user: GitHub, Render and Vercel accounts, and Atlas network access that allows Render to connect.

Test:

- [ ] The live `/api/health` returns `200`
- [ ] The full user and admin flow works on the Vercel URL with no CORS errors
- [ ] Refreshing a page such as `/tickets` does not give a 404
- [ ] No secrets are in the GitHub repository

Note: a free Render service sleeps when idle, so the first request can be slow.

### Phase 7: Email on status change

Build: `utils/sendEmail.js` using the Brevo HTTP API, called when a ticket's status changes.
Needs from the user: a Brevo account, an API key and a verified sender email.

Rules: send only when the status really changed. If the email fails, log it, but the ticket update must still succeed.

Test:

- [ ] Open → In Progress sends one email to the ticket owner
- [ ] Changing only the priority, or saving the same status, sends nothing
- [ ] With a wrong API key, the status still updates and the error is logged
- [ ] It works on the live site after adding the Brevo variables to Render
