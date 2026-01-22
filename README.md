# Backend Engineering Assessment

## Overview
This repository contains a backend engineering assessment designed to evaluate real-world Node.js and TypeScript backend development skills using Express, PostgreSQL, and Knex.

---

## Getting Started

```bash
npm install
npm run migrate:latest
npm run dev
```

---

## Available Tasks

### Task 1: JWT Authentication System
Implement stateless authentication with secure password hashing and JWT-based authorization.

**Endpoints**
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

---

### Task 2: User Favorites API
Allow authenticated users to favorite games.

**Endpoints**
- GET /api/favorites
- POST /api/favorites
- DELETE /api/favorites/:gameId

All endpoints require authentication.

---

### Task 3: Odds Snapshot History
Persist periodic odds snapshots and expose a historical query API.

**Endpoints**
- GET /api/odds/history/:gameId
- POST /api/jobs/ingest

Cron job runs every 10 minutes.

---

## Implementation Details

### Task 1: Authentication
- **POST /api/auth/register**: Create a new user account.
  - Body: `{ "email": "user@example.com", "password": "password123" }`
  - Response: `201 Created` with user data and JWT token.
- **POST /api/auth/login**: Authenticate and receive a JWT.
  - Body: `{ "email": "user@example.com", "password": "password123" }`
  - Response: `200 OK` with user data and JWT token.
- **GET /api/auth/me**: Get current user profile (Protected).
  - Header: `Authorization: Bearer <token>`
  - Response: `200 OK` with user data.

### Task 2: Favorites
- **GET /api/favorites**: List user's favorited games.
  - Header: `Authorization: Bearer <token>`
  - Response: `200 OK` with list of favorited games.
- **POST /api/favorites**: Add a game to favorites.
  - Header: `Authorization: Bearer <token>`
  - Body: `{ "game_id": "game_id_here" }`
  - Response: `201 Created`.
- **DELETE /api/favorites/:gameId**: Remove a game from favorites.
  - Header: `Authorization: Bearer <token>`
  - Response: `200 OK`.

### Task 3: Odds History
- **GET /api/odds/history/:gameId**: Retrieve historical odds for a game.
  - Query Params: `bookmaker_key` (optional), `limit` (optional, default 50).
  - Response: `200 OK` with history snapshots ordered by time DESC.
- **POST /api/jobs/ingest**: Manually trigger the odds snapshot job.
  - Response: `200 OK`.

---

## Submission Guidelines
- Ensure migrations run successfully
- APIs respond correctly
- Include brief documentation and example requests
- Unit tests are optional

---

## Evaluation Criteria
| Area | Weight |
|----|----|
| Functionality | 40% |
| Code Quality | 25% |
| Error Handling | 20% |
| Database Design | 10% |
| Documentation | 5% |

Good luck, and thank you for your time.
