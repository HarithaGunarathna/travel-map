import 'dotenv/config';

// Default to the local Docker Postgres if no DATABASE_URL is provided,
// so integration tests can connect out of the box.
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    'postgresql://postgres:postgres@localhost:5432/travel_diary';
}
