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

**Tool used:** Claude (Anthropic), through the claude.ai chat interface. I did not use any other AI tool.

**How I used it**
- I gave Claude the kata brief. It proposed the stack (Node.js/Express, SQLite, JWT, React + Tailwind) and generated the initial project: backend API, database schema, tests and frontend.
- **Backend (TDD):** Claude wrote the API tests from the business rules first (red), then the services and routes to make them pass (green). Later it added validator unit tests, a validators module and a refactor of the services, in that order.
- **Frontend:** Claude generated the React components. At my request it later added venue / price-range / date-range filters, a full edit-event modal and component tests (Vitest + React Testing Library).
- **Debugging and setup:** I pasted my terminal errors and screenshots into the chat (missing `npm install`, running backend and frontend together, creating the admin account, Git/GitHub steps) and Claude explained the fixes. It also helped me clean up the repository (ignoring the Vite cache, setting the commit author).
- **My part:** I ran both the backend and frontend locally, tested the user and admin flows by hand (register, login, add/edit events, book, cancel), took the screenshots, and set up and pushed the repository.

**Commit history:** every AI-assisted commit has a `Co-authored-by: Claude` trailer. The first commits (scaffold, API, UI) were made as large steps, while the later ones (validators, frontend components, filters, edit form) follow smaller red → green → refactor steps. All of them were produced in AI-assisted working sessions.

**Reflection**
AI helped me get a complete, tested full-stack application much faster than I could have alone, and it kept the work organised around the business rules and tests. It still needed checking: problems such as missing dependencies, how the admin role is assigned (by registering with a specific email) and small UI details only showed up when I actually ran the app. I learned to treat AI output as a draft that has to be run, tested and understood, especially the JWT/role checks, the atomic `UPDATE ... WHERE seats >= ?` that prevents overselling, and what red-green-refactor means, rather than something to trust blindly.

The full conversation is in `prompts/claude-chat.md` (public share link), unedited.