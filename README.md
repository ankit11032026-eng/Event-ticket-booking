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
_TODO: add screenshots of login, events dashboard, My Bookings, admin form (put in `docs/`)._

## My AI Usage
**Tools:** Claude (Anthropic).
**How I used it:** _TODO – write in your own words._ e.g. generated project scaffold, drafted tests from the business rules, implemented service layer and React UI; I reviewed the code, ran the tests and the app.
**Reflection:** _TODO – your honest reflection on how AI changed your workflow, what you verified/changed yourself, what you learned._

Full chat history is in `prompts/` (unedited).
