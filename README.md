# 🎟️ Ticketr — Event Ticketing API

A RESTful backend for an event ticketing platform. Organisers create and manage events; attendees browse events, book tickets and cancel bookings. Seat availability is updated atomically so the same seat can never be sold twice.

**🌐 Live API:** `https://ticketr-sage.vercel.app/`

---

## Table of Contents

- [🎟️ Ticketr — Event Ticketing API](#️-ticketr--event-ticketing-api)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
  - [Tech Stack](#tech-stack)
  - [Project Structure](#project-structure)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
    - [Scripts](#scripts)
  - [Environment Variables](#environment-variables)
  - [Database Schema](#database-schema)
  - [Authentication](#authentication)
  - [Response Format](#response-format)
  - [API Endpoints](#api-endpoints)
    - [Auth](#auth)
      - [1. Sign Up](#1-sign-up)
      - [2. Log In](#2-log-in)
      - [3. Refresh Access Token](#3-refresh-access-token)
    - [Events](#events)
      - [4. Create Event](#4-create-event)
      - [5. Get All Events](#5-get-all-events)
      - [6. Get Event by ID](#6-get-event-by-id)
      - [7. Update Event](#7-update-event)
      - [8. Delete Event](#8-delete-event)
    - [Bookings](#bookings)
      - [9. Book Tickets](#9-book-tickets)
      - [10. Get My Bookings](#10-get-my-bookings)
      - [11. Cancel Booking](#11-cancel-booking)
  - [Error Codes](#error-codes)

---

## Features

- **JWT authentication** with short-lived access tokens and an `httpOnly` refresh-token cookie
- **Role-based access control** — `attendee` and `organiser` roles
- **Event management** — create, list, search, view, update and delete events (owners only)
- **Case-insensitive search** on event title and description
- **Ticket booking** with atomic seat reservation (no overselling under concurrent requests)
- **Booking cancellation** that returns seats to the event
- **Database-level integrity** — enums, `CHECK` constraints and foreign keys back up every business rule
- **Centralised error handling** with consistent JSON error responses

## Tech Stack

| Layer      | Technology                                  |
| ---------- | ------------------------------------------- |
| Runtime    | Node.js                                     |
| Language   | TypeScript                                  |
| Framework  | Express 5                                   |
| Database   | PostgreSQL (Neon) via `pg`                  |
| Auth       | `jsonwebtoken`, `bcryptjs`, `cookie-parser` |
| Validation | `validator` + custom checks                 |
| Deployment | Vercel                                      |

## Project Structure

```
src/
├── app.ts                  # Express app, middleware, routes, error handler
├── server.ts               # Entry point: initialises DB, starts server
├── config/
│   └── config.ts           # Loads and validates environment variables
├── db/
│   ├── index.ts            # pg Pool + initDB()
│   └── schema.ts           # Enums, tables, indexes, views
├── middleware/
│   ├── auth/               # JWT + role-based auth middleware
│   └── globalErrorHandler.ts
├── modules/
│   ├── auth/               # route · controller · service · repository · interface
│   ├── events/
│   └── bookings/
├── types/                  # Shared types (roles, Express Request extension)
└── utils/
    ├── AppError.ts         # Error class carrying an HTTP status code
    └── sendResponse.ts     # Consistent success responses
```

Each module follows the same layering:

```
route → controller → service → repository → database
```

- **Route** — maps URLs to controllers and applies auth middleware
- **Controller** — reads and validates the request, sends the response
- **Service** — business rules (ownership, dates, status checks)
- **Repository** — SQL queries only

## Getting Started

### Prerequisites

- Node.js 20+
- A PostgreSQL database (e.g. a free [Neon](https://neon.tech) project)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/jawadjb21/ticketr.git
cd ticketr

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env
# then fill in the values (see below)

# 4. Start the development server
npm run dev
```

The server runs on `http://localhost:3000` by default. On startup, `initDB()` creates the enums, tables, indexes and views if they don't already exist, so no manual migration step is needed.

### Scripts

| Command         | Description                    |
| --------------- | ------------------------------ |
| `npm run dev`   | Start in watch mode with `tsx` |
| `npm run build` | Compile TypeScript to `dist/`  |
| `npm start`     | Run the compiled build         |

## Environment Variables

Create a `.env` file in the project root. A template is provided in `.env.example`:

```env
# Server
PORT=3000
ENVIRONMENT=DEVELOPMENT          # set to PRODUCTION when deployed

# Database (Neon / PostgreSQL connection string)
NEONDB_URI="postgresql://<user>:<password>@<host>/<database>?sslmode=verify-full"

# JWT secrets — generate with:
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=
JWT_REFRESH_SECRET=
```

| Variable             | Description                                       |
| -------------------- | ------------------------------------------------- |
| `PORT`               | Local port (ignored on Vercel)                    |
| `ENVIRONMENT`        | `PRODUCTION` enables the `secure` flag on cookies |
| `NEONDB_URI`         | PostgreSQL connection string                      |
| `JWT_SECRET`         | Secret for signing access tokens                  |
| `JWT_REFRESH_SECRET` | Separate secret for signing refresh tokens        |

> Never commit your real `.env` file. It is listed in `.gitignore`.

## Database Schema

**Enums**

| Enum             | Values                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `user_role`      | `attendee`, `organiser`                                                                                                                             |
| `event_category` | `music`, `tech`, `sports`, `arts`, `theatre`, `comedy`, `film`, `food`, `business`, `education`, `health`, `gaming`, `charity`, `festival`, `other` |
| `booking_status` | `confirmed`, `cancelled`                                                                                                                            |

**Tables**

```
users
├── id            SERIAL PK
├── name          VARCHAR(32)  NOT NULL
├── email         VARCHAR(255) NOT NULL UNIQUE
├── password      VARCHAR(255) NOT NULL          (bcrypt hash)
├── role          user_role    NOT NULL DEFAULT 'attendee'
└── created_at / updated_at

events
├── id               SERIAL PK
├── title            VARCHAR(64)    NOT NULL
├── description      TEXT           NOT NULL
├── category         event_category NOT NULL
├── date             TIMESTAMPTZ    NOT NULL
├── location         VARCHAR(255)   NOT NULL
├── total_seats      INT  NOT NULL  CHECK (total_seats > 0)
├── available_seats  INT  NOT NULL  CHECK (available_seats BETWEEN 0 AND total_seats)
├── price            NUMERIC(8,2) NOT NULL CHECK (price >= 0)
├── organiser_id     INT  NOT NULL  → users(id) ON DELETE CASCADE
└── created_at / updated_at

bookings
├── id              SERIAL PK
├── event_id        INT NOT NULL → events(id) ON DELETE RESTRICT
├── attendee_id     INT NOT NULL → users(id)
├── tickets_booked  INT NOT NULL CHECK (tickets_booked > 0)
├── total_price     NUMERIC(10,2) NOT NULL CHECK (total_price >= 0)
├── status          booking_status NOT NULL DEFAULT 'confirmed'
└── created_at / updated_at
```

`ON DELETE RESTRICT` on `bookings.event_id` guarantees that an event with confirmed bookings can never be deleted, even if application checks are bypassed.

## Authentication

1. **Sign up** or **log in** to receive an **access token** in the response body. Login also sets a **refresh token** in an `httpOnly` cookie.
2. Send the access token with every protected request, in either format:

   ```
   Authorization: Bearer <ACCESS_TOKEN>
   Authorization: <ACCESS_TOKEN>
   ```

3. When the access token expires, protected routes return `401`. Call `POST /api/v1/auth/refresh` (the browser sends the cookie automatically) to receive a new access token, then retry the request.

Roles are checked against the **current** database record on every request, so role changes take effect immediately.

## Response Format

**Success**

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {}
}
```

**Error**

```json
{
  "success": false,
  "message": "What went wrong"
}
```

---

## API Endpoints

**Base URL:** `/api/v1`

| #   | Method | Endpoint               | Access                |
| --- | ------ | ---------------------- | --------------------- |
| 1   | POST   | `/auth/signup`         | Public                |
| 2   | POST   | `/auth/login`          | Public                |
| 3   | POST   | `/auth/refresh`        | Refresh cookie        |
| 4   | POST   | `/events`              | Organiser             |
| 5   | GET    | `/events`              | Public                |
| 6   | GET    | `/events/:id`          | Public                |
| 7   | PATCH  | `/events/:id`          | Organiser (owner)     |
| 8   | DELETE | `/events/:id`          | Organiser (owner)     |
| 9   | POST   | `/bookings`            | Attendee              |
| 10  | GET    | `/bookings`            | Authenticated         |
| 11  | PATCH  | `/bookings/:id/cancel` | Authenticated (owner) |

---

### Auth

#### 1. Sign Up

`POST /api/v1/auth/signup`

**Request body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organiser"
}
```

- `name`, `email`, `password` are required
- `email` must be a valid email address
- `password` must be at least 8 characters
- `role` is optional (`attendee` | `organiser`), defaults to `attendee`

**Success — `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organiser",
    "created_at": "2026-11-15T10:00:00.000Z",
    "updated_at": "2026-11-15T10:00:00.000Z"
  }
}
```

**Errors:** `400` missing/invalid fields · `409` email already registered

---

#### 2. Log In

`POST /api/v1/auth/login`

**Request body**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success — `200 OK`** (also sets the `refreshToken` cookie)

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organiser"
    }
  }
}
```

**Errors:** `400` missing fields · `401` invalid email or password

---

#### 3. Refresh Access Token

`POST /api/v1/auth/refresh`

Reads the `refreshToken` cookie set at login. No body required.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Access token refreshed",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:** `401` missing, invalid or expired refresh token

---

### Events

#### 4. Create Event

`POST /api/v1/events` — **Organiser only**

**Request body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

- `organiser_id` is taken from the authenticated user, never from the body
- `available_seats` starts equal to `total_seats`
- `date` must be a valid ISO date in the future

**Success — `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organiser_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` validation failure · `401` missing/invalid token · `403` caller is not an organiser

---

#### 5. Get All Events

`GET /api/v1/events` — **Public**

**Query parameters**

| Param    | Required | Description                                                          |
| -------- | -------- | -------------------------------------------------------------------- |
| `search` | No       | Case-insensitive partial match (`ILIKE`) on `title` or `description` |

Examples:

```
GET /api/v1/events
GET /api/v1/events?search=typescript
```

Results are ordered by `created_at` descending (newest first). Special characters in `search` (`%`, `_`, `\`) are matched literally.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organiser_id": 1,
      "...": "..."
    }
  ]
}
```

An empty result returns `200` with `"data": []`.

---

#### 6. Get Event by ID

`GET /api/v1/events/:id` — **Public**

Returns the event with its organiser's public details.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organiser_id": 1,
    "organiser": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` invalid id · `404` event not found

---

#### 7. Update Event

`PATCH /api/v1/events/:id` — **Organiser who owns the event**

Send only the fields to change (all optional):

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Business rules**

- Changing `total_seats` adjusts `available_seats` by the same difference.
  _Example:_ 50 seats with 10 sold → updating to 60 gives `available_seats = 50`.
- `total_seats` cannot be reduced below the number of tickets already sold.
- Changing `price` affects only future bookings; existing bookings keep their `total_price`.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "total_seats": 60,
    "available_seats": 60,
    "...": "...",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` missing/invalid token · `403` not the owner · `404` event not found

---

#### 8. Delete Event

`DELETE /api/v1/events/:id` — **Organiser who owns the event**

**Business rules**

- An event with any `confirmed` booking cannot be deleted (`400`), to preserve booking history.
- Otherwise the event is deleted, together with any `cancelled` bookings, in a single transaction.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

**Errors:** `400` event has confirmed bookings · `401` missing/invalid token · `403` not the owner · `404` event not found

---

### Bookings

#### 9. Book Tickets

`POST /api/v1/bookings` — **Attendee**

**Request body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business rules**

- The event must exist and must not have started yet.
- Organisers cannot book their own events.
- Seats are reserved and the booking created **atomically**: if two requests compete for the last seats, only one succeeds.
- `total_price` is calculated on the server as `price × tickets_booked`.

**Success — `201 Created`**

```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Errors:** `400` validation failure / event already passed / not enough seats · `401` missing/invalid token · `403` booking own event · `404` event not found

---

#### 10. Get My Bookings

`GET /api/v1/bookings` — **Authenticated**

Returns the logged-in user's bookings with event details, newest first.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "event": {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      }
    }
  ]
}
```

A user with no bookings receives `200` with `"data": []`.

**Errors:** `401` missing/invalid token

---

#### 11. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` — **Authenticated user who owns the booking**

**Business rules**

1. The booking must exist (`404`) and belong to the caller (`403`).
2. An already-cancelled booking returns `409`.
3. A booking cannot be cancelled after the event has started (`400`).
4. On success, the status becomes `cancelled` and `tickets_booked` are returned to the event's `available_seats` — both in one atomic statement.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Errors:** `400` invalid id / event already started · `401` missing/invalid token · `403` not the owner · `404` booking not found · `409` already cancelled

---

## Error Codes

| Code  | Meaning               | Typical causes                                                                 |
| ----- | --------------------- | ------------------------------------------------------------------------------ |
| `400` | Bad Request           | Missing or invalid fields, past dates, not enough seats, constraint violations |
| `401` | Unauthorized          | Missing, invalid or expired token; wrong login credentials                     |
| `403` | Forbidden             | Wrong role, or acting on a resource you don't own                              |
| `404` | Not Found             | Event, booking or route does not exist                                         |
| `409` | Conflict              | Email already registered, booking already cancelled                            |
| `500` | Internal Server Error | Unexpected server or database failure                                          |

PostgreSQL errors are mapped to client errors by the global error handler: `23505` (unique violation) → `409`, `23514` (check violation) and `22P02` (invalid input) → `400`.
