# EventBooker: Event Advertising & Browsing Platform

A full-stack web platform for publishing and discovering events. Visitors browse, search, react to and comment on events and RSVP to them. Event creators manage their own events, and admins manage users and categories.

## Features

**Public site**
- Home page with the latest events, plus **trending** (most viewed and most reacted)
- Browse by **category** and full-text **search**, both with **pagination**
- Event page with tags, related events, view counter, **likes/dislikes**, **comments** (which can also be liked) and **RSVP** with capacity tracking
- Anonymous visitors are identified by a cookie, so a view and a reaction count **once per visitor**

**Dashboard**
- JWT login (HTTP-only cookie) with **role-based access**: `admin` and `event_creator`
- CRUD for events (with tags), categories and users. Admins can activate or deactivate accounts.
- Server-side validation and consistent error responses

## Architecture

```
frontend/  React 19 + Vite + React Router 7 + Tailwind CSS 4, Axios
   pages/public     Home, Trending, Categories, Search, Event details
   pages/dashboard  Events, Categories, Users (CRUD forms)
   contexts/        Auth context
         │  REST (JSON)
backend/   Node.js + Express 5 + mysql2 (no ORM)
   routes → controllers → services → repositories
   middlewares/  auth (JWT), roleGuard, visitorIdentity
   utils/        pagination, jwt, password (bcrypt)
         │
      MySQL 8   (schema in backend/schema.sql)
```

The backend uses a layered design: routes only map URLs, controllers handle HTTP, services hold business rules (permissions, validation, RSVP capacity), and repositories contain plain parameterized SQL. Reaction toggles use transactions with `SELECT … FOR UPDATE` so concurrent clicks can't corrupt the counters.

## Running locally

```bash
# 1. Database
mysql -u root -p < backend/schema.sql

# 2. Backend (http://localhost:8080)
cd backend
cp .env.example .env      # set DB credentials and JWT_SECRET
npm install
npm run dev

# 3. Frontend (http://localhost:5173)
cd ../frontend
npm install
npm run dev               # set VITE_API_URL if the API isn't on :8080
```

To log into the dashboard, insert a first admin user with a bcrypt-hashed password.

---

Project for the *Web Programming* course at the School of Computing (RAF), Belgrade.
