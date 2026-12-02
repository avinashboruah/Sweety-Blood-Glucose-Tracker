# Sweety — Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking web application where registered users can securely log up to four daily blood glucose readings across four meal/fasting slots, manage their entries, and view daily, month-to-date, and previous-month summary reports.

---

## Screenshots & Demo

- **Demo walkthrough video (~1 min, 554 KB):** [docs/demo.mp4](docs/demo.mp4)

### Login
![Sweety Login Page](docs/screenshots/01-login.png)

### Dashboard (Daily 4-Slot Logbook & Monthly Overview)
![Sweety Dashboard](docs/screenshots/02-dashboard.png)

### Reports — Daily Breakdown & Distribution
![Sweety Daily Report](docs/screenshots/03-reports-daily.png)

### Reports — Month-to-Date Trend Chart
![Sweety Monthly Trend Report](docs/screenshots/04-reports-monthly-trend.png)

---

## Features

- **User Authentication & Isolation:** Account registration and login with `bcrypt`-hashed passwords, JWT bearer authentication, and strict user-level data isolation.
- **Daily Glucose Readings (CRUD):** Add, view, edit (`PUT`/`PATCH`), and delete readings with a maximum of 4 readings per day and 1 reading per slot per date:
  - `MORNING` — Morning (fasting)
  - `AFTER_BREAKFAST` — After breakfast
  - `AFTER_LUNCH` — After lunch
  - `AFTER_DINNER` — After dinner
- **Server & Client Validation:** Rejects missing values, non-whole numbers (including decimals), out-of-range values (`< 40` or `> 600` mg/dL), invalid slots, future dates, duplicate slots, and >4 daily entries with clear error messages.
- **Reports:** Daily, Month-to-date, and Previous-month summaries showing highest, lowest, average (rounded to 1 decimal place), total count, daily reading breakdown, interactive Recharts trend line charts, and friendly empty states.
- **Papermorphism UI:** Tactile paper-inspired React interface built with Tailwind CSS v4.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS v4, Recharts |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL (`pg`) |
| Auth & Security | `bcrypt`, `jsonwebtoken` (JWT) |
| Testing | Jest, Supertest, ESLint |

---

## Prerequisites

- **Node.js** `>= 20` (tested on `v24.20.0`) and `npm`
- **PostgreSQL** `16` (either via Docker or a local PostgreSQL installation)

---

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/avinashboruah/Sweety-Blood-Glucose-Tracker.git
   cd Sweety-Blood-Glucose-Tracker
   ```

2. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../client
   npm install
   ```

---

## Environment Configuration

Copy [server/.env.example](server/.env.example) to `server/.env`:

```bash
cd server
cp .env.example .env
```

`server/.env` should live inside the `server/` directory (it is ignored by Git).

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port the Express backend listens on | `5000` |
| `DATABASE_URL` | PostgreSQL connection string for development | `postgresql://sweety_user:sweety_pass@localhost:5432/sweety` |
| `TEST_DATABASE_URL` | Isolated PostgreSQL connection string for automated tests (`NODE_ENV=test`) | `postgresql://sweety_user:sweety_pass@localhost:5432/sweety_test` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | Long random hex string |

---

## Database Setup

### 1. Start PostgreSQL and create databases

**Option A — Using Docker:**
```bash
docker run -d \
  --name sweety-pg \
  --restart unless-stopped \
  -e POSTGRES_USER=sweety_user \
  -e POSTGRES_PASSWORD=sweety_pass \
  -e POSTGRES_DB=sweety \
  -p 5432:5432 \
  -v sweety_pgdata:/var/lib/postgresql/data \
  postgres:16

docker exec -it sweety-pg psql -U sweety_user -d sweety -c "CREATE DATABASE sweety_test;"
```

**Option B — Local PostgreSQL:**
Create a user/password matching your `server/.env` and create both `sweety` and `sweety_test` databases (`createdb sweety && createdb sweety_test`).

### 2. Apply schema migrations

From `server/`:
```bash
npm run migrate
NODE_ENV=test npm run migrate
```

### 3. Seed demo data

From `server/`:
```bash
npm run seed
```

The seed script is idempotent (safe to re-run) and creates a demo account with sample readings across today and the previous month:

- **Email:** `demo@sweety.app`
- **Password:** `demo1234`

---

## Running the Application

### Option A — One-command Docker Compose (Recommended)

From the project root (make sure port `5432`, `5000`, and `5173` are free):

```bash
docker compose up --build
```

In another terminal, seed the demo account (`demo@sweety.app` / `demo1234`):

```bash
docker compose exec server npm run seed
```

Open **`http://localhost:5173`** in your browser. Nginx serves the production React build and proxies `/api/*` requests to the backend container, which automatically applies database migrations on startup.

To stop containers:

```bash
docker compose down
```

### Option B — Local Development Servers

Start the backend and frontend in separate terminals:

1. **Backend (`http://localhost:5000`):**
   ```bash
   cd server
   npm run dev
   ```

2. **Frontend (`http://localhost:5173`):**
   ```bash
   cd client
   npm run dev
   ```

Open **`http://localhost:5173`** in your browser. Vite proxies `/api/*` requests to `http://localhost:5000`.

---

## Testing

### Backend API Tests (Jest + Supertest)

Ensure `TEST_DATABASE_URL` in `server/.env` points to your isolated `sweety_test` database, then run:

```bash
cd server
npm test
```

*(Runs sequentially with `--runInBand` against `sweety_test`, truncating test tables between test cases so your development database is never modified.)*

### Frontend Lint & Build Check

```bash
cd client
npm run lint
npm run build
```

---

## API Documentation

All endpoints under `/api/readings`, `/api/reports`, and `/api/auth/me` require the header:

```text
Authorization: Bearer <jwt_token>
```

### Health Check
- `GET /api/health` — Checks server and PostgreSQL connectivity (`200 { "status": "ok", "db": "connected" }`).

### Authentication
| Method | Endpoint | Auth | Request Body | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | Registers a new user (`201`, bcrypt-hashed password) |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Authenticates user and returns `{ token, user }` (`200`) |
| `GET` | `/api/auth/me` | Bearer JWT | — | Returns currently authenticated user profile |

### Glucose Readings
Allowed `slot` values: `MORNING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, `AFTER_DINNER`.  
`date` format: `YYYY-MM-DD` (cannot be in the future). `value`: integer `40–600`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/readings` | Bearer JWT | Add a reading (`{ date, slot, value }`) |
| `GET` | `/api/readings` | Bearer JWT | List user's readings (optional `?date=YYYY-MM-DD`) |
| `GET` | `/api/readings/:id` | Bearer JWT | Get one reading owned by the user (`404` otherwise) |
| `PUT` | `/api/readings/:id` | Bearer JWT | Replace a reading owned by the user |
| `PATCH` | `/api/readings/:id` | Bearer JWT | Partially update a reading owned by the user |
| `DELETE` | `/api/readings/:id` | Bearer JWT | Delete a reading owned by the user |

### Reports
Optional query parameter: `?date=YYYY-MM-DD` (defaults to today).

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reports/daily` | Bearer JWT | Summary stats + ordered `readings` for the selected date |
| `GET` | `/api/reports/month-to-date` | Bearer JWT | Summary stats + daily `trend` series from the 1st of the month through the selected date |
| `GET` | `/api/reports/monthly` | Bearer JWT | Summary stats + daily `trend` series for the complete previous calendar month |

---

## Notes

### Assumptions & Design Decisions
- **Post-registration flow:** Registering an account redirects the user to `/login` with a confirmation message rather than automatically issuing a session token.
- **Calendar date handling:** Reading and report dates are stored as SQL `DATE` and parsed/returned strictly as `YYYY-MM-DD` strings (`pg` type parser override + `TO_CHAR`) to avoid UTC timezone shifts across regions.
- **Edit conflicts:** Updating a reading to a `(date, slot)` already occupied by another reading returns `409 Conflict` (`You already have an [slot] reading for this date.`); moving a reading to a date that already has 4 other readings returns `400` (`You can add only 4 readings per day.`).
- **Reading list scope:** `GET /api/readings` returns all readings for the authenticated user (optionally filtered by `?date=YYYY-MM-DD`), ordered newest date first and logical slot order (`MORNING` through `AFTER_DINNER`).
- **Token storage:** JWTs (7-day expiry) are stored in `localStorage` (`sweety_token`) and sent via `Authorization: Bearer <token>`.
- **Empty reports:** Date ranges with no readings return `count: 0` with `highest`, `lowest`, and `average` set to `null` (plus `readings: []` for daily reports).
- **Dashboard & report refresh:** Creating, editing, or deleting a reading immediately refreshes the Dashboard; navigating to Reports fetches fresh aggregates from the backend.

### Possible Future Improvements
- Switch token transport to `HttpOnly`, `Secure`, `SameSite` cookies for stronger XSS protection.
- Add pagination (`?page=&limit=`) on `GET /api/readings` for long-term logs.
- Add React Testing Library component tests for the frontend reading form and pages.
