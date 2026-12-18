# Help Desk

A full stack support ticket app. Users raise tickets and follow their progress. Admins manage every ticket and reply to users.

## Live demo

| | Link |
| --- | --- |
| App | _Add the Vercel link here_ |
| API health check | _Add the Render link here, ending in `/api/health`_ |

The API runs on a free server that sleeps when nobody uses it. The first request can take about a minute.

## Screenshots

_Save the images in `docs/screenshots/` and add them here, for example:_

```md
![My tickets](docs/screenshots/my-tickets.png)
![Ticket details](docs/screenshots/ticket-details.png)
![Admin dashboard](docs/screenshots/admin-dashboard.png)
```

## Features

**Users**

- Register, log in and stay logged in after a refresh
- Create tickets and see only their own
- Add comments to their tickets
- Get an email when an admin changes the status of their ticket

**Admins**

- See every ticket with the user's name and email
- Change the status (Open, In Progress, Resolved) and the priority (Low, Medium, High)
- Reply to any ticket
- See ticket counts on a dashboard

**Everyone**

- Search by title and description, filter by status, and move through pages
- Search, status and page stay in the URL, so refresh and the back button work

**Security**

- Passwords are stored as bcrypt hashes
- The server checks the role on every admin request, not only the browser
- Opening another user's ticket returns `404`, so nobody can tell that it exists
- Login and register are rate limited

## Tech stack

| Part | Tools |
| --- | --- |
| Client | React, TypeScript, Vite, React Router, Bootstrap 5, Axios |
| Server | Node.js, Express, JavaScript (ES modules) |
| Database | MongoDB Atlas with Mongoose |
| Login | JSON Web Tokens (JWT) and bcrypt |
| Email | Brevo HTTP API |
| Hosting | Vercel (client), Render (server) |

## Run it locally

You need Node.js 24 and a MongoDB database, such as a free MongoDB Atlas cluster.

1. Clone the repository and open its folder.

2. Start the server:

   ```bash
   cd server
   npm install
   cp .env.example .env
   ```

   Fill in `server/.env` (see the table below), then run:

   ```bash
   npm run seed:admin   # creates the first admin, needed only once
   npm run dev
   ```

   The API runs on `http://localhost:5050`.

3. Start the client in a second terminal:

   ```bash
   cd client
   npm install
   cp .env.example .env
   npm run dev
   ```

   Open `http://localhost:5173`.

### Sample tickets

To try out search and pages, run these in `server`. They use the database in `server/.env`.

```bash
npm run sample:create user@example.com   # adds 25 tickets to a registered user
npm run sample:remove                    # removes only those tickets
```

## Environment variables

Never commit a `.env` file. Only the `.env.example` files, which have no real values, belong in Git.

**Server**

| Name | Purpose |
| --- | --- |
| `PORT` | Port of the API. Use `5050` locally. Render sets its own. |
| `MONGO_URI` | MongoDB connection string (secret) |
| `JWT_SECRET` | Long random text used to sign login tokens (secret) |
| `JWT_EXPIRES_IN` | How long a login lasts, e.g. `7d` |
| `CLIENT_URL` | Address of the client. Only this site may call the API from a browser. |
| `TRUST_PROXY_HOPS` | Number of proxies in front of the server. Empty locally, `3` on Render. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin, used only by `npm run seed:admin` |
| `BREVO_API_KEY` | Brevo API key, used to send emails (secret) |
| `EMAIL_FROM` | Sender address, verified in Brevo |
| `EMAIL_FROM_NAME` | Sender name, e.g. `Help Desk` |

The three email variables are optional. Without them the app works, but sends no emails.

**Client**

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | Address of the API, ending in `/api`. Visible in the browser, so never a secret. |

## Deploy

**Server on Render** (Web Service)

| Setting | Value |
| --- | --- |
| Root directory | `server` |
| Build command | `npm ci` |
| Start command | `npm start` |
| Health check path | `/api/health` |

Add the server variables above, except `PORT` and the `ADMIN_` ones. In MongoDB Atlas, the network access list must allow Render to connect.

**Client on Vercel**

| Setting | Value |
| --- | --- |
| Root directory | `client` |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

Add `VITE_API_URL`. It is read during the build, so redeploy after changing it.

After both are live, set `CLIENT_URL` on Render to the Vercel address.
