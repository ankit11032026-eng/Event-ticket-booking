# 🎟️ TicketNest – Event Ticket Booking System

Full-stack ticket booking app: **Node.js/Express + SQLite (file DB) + JWT** backend and a **React + Tailwind (Vite)** SPA.

## Features
- Register/login with JWT; role-based access (admin vs user)
- Events CRUD (admin), upcoming list, search by name/venue/category/date/price
- Book N tickets (atomic seat update → no overselling), total = price × tickets
- Cancel own booking before event starts (seats returned, no double-cancel)
- Search by name, venue, category, date range and price range
- Admin: add, fully edit (modal form), delete events, add seats
- Business rules: unique event code, whole-number ticket count ≤ seats, no booking past events

## Run locally
```bash
# Backend (http://localhost:4000)
cd backend && npm install && npm start
# Frontend (http://localhost:5173, proxies /api to backend)
cd frontend && npm install && npm run dev
```
Admin account: register with the email `admin@example.com` (override via `ADMIN_EMAIL` env). Optional env: `JWT_SECRET`, `DB_FILE`, `PORT`.

## Tests
```bash
cd backend && npm test     # Jest + Supertest (API, business rules, validators) with coverage
cd frontend && npm test    # Vitest + React Testing Library (filters, event card, event/edit form, bookings)
```
Full results: `TEST_REPORT.txt`.
Git history shows Red → Green → Refactor (`git log --oneline`): e.g. validator tests (red) → validators module (green) → services refactor; frontend component tests (red) → filters / edit form (green).

## Screenshots

**Login / Register**

![Login](docs/01-login.png)
![Register](docs/02-register.png)

**User – events dashboard with search/filters, and My Bookings (with Cancel)**

![User dashboard](docs/03-user-dashboard.png)
![My bookings](docs/04-my-bookings.png)

**Admin – dashboard with Edit / + Seats / Delete controls and Add event form**

![Admin dashboard](docs/05-admin-dashboard.png)

## My AI Usage
<!-- EDIT: make this your own words; interviewers will ask about it. -->

**Tool used:** Claude (Anthropic), through the claude.ai chat. No other AI tools.

**How I used it**
- I gave Claude the kata brief. It proposed the stack (Node/Express, SQLite, JWT, React + Tailwind) and generated the project.
- *Backend:* Claude wrote the API tests from the business rules first (red), then the services and routes (green). Later it added validator unit tests, a validators module and a refactor of the services, in that order.
- *Frontend:* Claude generated the React components, and later, at my request, added venue / price-range / date-range filters, a full edit-event modal, and component tests (Vitest + React Testing Library).
- *Debugging/setup:* I pasted my terminal errors (missing `npm install`, admin account setup, running backend and frontend together) and Claude explained the fixes.
- *My part:* I ran both apps locally, tested the user and admin flows by hand, took the screenshots, and wrote this documentation.

**Commit history:** every AI-assisted commit has a `Co-authored-by: Claude` trailer. The early commits (scaffold, API, UI) were made as large steps; the later ones (validators, frontend components, filters, edit form) follow smaller red → green → refactor steps. All were produced in AI-assisted working sessions.

**Reflection**
AI let me get a complete, tested full-stack app much faster than I could have alone, and it kept the work structured around tests and the business rules. It still needed checking: problems such as missing dependencies, how the admin role is assigned (by email at registration) and small UI details only showed up when I actually ran the app. I learned to treat AI output as a draft that I must run, test and understand (JWT/role checks, the atomic `UPDATE ... WHERE seats >= ?` that prevents overselling, and what red-green-refactor means) rather than something to trust blindly.
