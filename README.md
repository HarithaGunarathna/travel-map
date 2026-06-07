# Travel Diary

Map the places you've been, and dream where you're going next.

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS v3 (Zustand, React Router v6, Axios, Socket.io-client)
- **Backend:** Node.js + Express + TypeScript (Drizzle ORM, Socket.io)
- **Infrastructure:** PostgreSQL (PostGIS), Redis, Docker Compose

## Project Structure

```
travel-diary/
├── frontend/    # React + TypeScript + Vite + Tailwind CSS v3
├── backend/     # Node.js + Express + TypeScript
└── docker-compose.yml
```

## Running with Docker

1. Copy the example environment file and fill in your secrets:

   ```bash
   cp .env.example .env
   ```

2. Build and start all services (frontend, backend, postgres, redis):

   ```bash
   docker compose up --build
   ```

3. Once running:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:4000
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

To stop and remove the containers:

```bash
docker compose down
```
