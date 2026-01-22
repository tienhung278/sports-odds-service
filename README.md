# Sports Odds Service

A Node.js/TypeScript backend service for aggregating and tracking sports odds. This service provides user authentication, a favorites system for games, and historical tracking of odds snapshots.

## Features

- **JWT Authentication**: Secure user registration, login, and protected profile access.
- **Favorites System**: Idempotent API for users to manage their favorite games.
- **Odds Snapshot History**: Automatic periodic snapshots of current odds and historical data retrieval.
- **Background Jobs**: Scheduled tasks using `node-cron` for data ingestion.
- **Production Ready**: Structured using layered architecture (Controllers, Services, Repositories), robust error handling, and logging with Winston.

## Tech Stack

- **Node.js** (>=18.0.0)
- **TypeScript**
- **Express** (Web Framework)
- **PostgreSQL** (Database)
- **Knex.js** (Query Builder & Migrations)
- **JWT** (Authentication)
- **Bcrypt** (Password Hashing)
- **Node-cron** (Scheduled Jobs)
- **Winston** (Logging)

## Getting Started

### Prerequisites

- PostgreSQL installed and running.
- Node.js (>=18.0.0) and npm.

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory and configure your environment variables (see `.env.example` or the list below).

### Environment Variables

```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sports_odds
DB_USER=your_user
DB_PASSWORD=your_password
MIGRATION_URL=postgresql://your_user:your_password@localhost:5432/sports_odds

JWT_SECRET=your_secret_key
```

### Database Setup

Run the migrations to create the necessary tables:

```bash
npm run migrate:latest
```

### Running the Service

- **Development Mode**:
  ```bash
  npm run dev
  ```
- **Production Build**:
  ```bash
  npm run build
  npm start
  ```

## API Documentation

### Authentication

#### Register
`POST /api/auth/register`
- **Body**: `{ "email": "user@example.com", "password": "password123" }`
- **Success Response**: `201 Created` with user data and JWT token.

#### Login
`POST /api/auth/login`
- **Body**: `{ "email": "user@example.com", "password": "password123" }`
- **Success Response**: `200 OK` with user data and JWT token.

#### Get Current User
`GET /api/auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Success Response**: `200 OK` with user profile data.

---

### Favorites

#### List Favorites
`GET /api/favorites`
- **Headers**: `Authorization: Bearer <token>`
- **Success Response**: `200 OK` with a list of favorited games including details.

#### Add Favorite
`POST /api/favorites`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ "game_id": "game-uuid-or-string" }`
- **Success Response**: `201 Created`. This operation is idempotent.

#### Remove Favorite
`DELETE /api/favorites/:gameId`
- **Headers**: `Authorization: Bearer <token>`
- **Success Response**: `200 OK`.

---

### Odds History

#### Get History
`GET /api/odds/history/:gameId`
- **Query Params** (Optional):
  - `bookmaker_key`: Filter by bookmaker (e.g., `draftkings`)
  - `limit`: Number of records (default 50)
- **Success Response**: `200 OK` with historical odds snapshots ordered by time descending.

#### Trigger Snapshot Manually
`POST /api/jobs/ingest`
- **Success Response**: `200 OK`. Triggers an immediate snapshot of current odds.

## Background Jobs

The service runs a scheduled job every **10 minutes** to capture snapshots of current odds from the `odds` table and store them in `odds_history`. This is initialized automatically when the server starts.

## Error Handling

The API uses standard HTTP status codes:
- `200/201`: Success
- `400`: Bad Request (Validation errors)
- `401`: Unauthorized (Missing or invalid token)
- `404`: Not Found
- `409`: Conflict (e.g., Email already registered)
- `500`: Internal Server Error
