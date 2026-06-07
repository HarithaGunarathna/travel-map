import { pgTable, uuid, text, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { maps } from './maps';

export const collaboratorRole = pgEnum('collaborator_role', [
  'editor',
  'viewer',
]);

export const collaborators = pgTable('collaborators', {
  id: uuid('id').primaryKey().defaultRandom(),
  mapId: uuid('map_id')
    .notNull()
    .references(() => maps.id, { onDelete: 'cascade' }),
  // References a Supabase auth user id.
  userId: text('user_id').notNull(),
  role: collaboratorRole('role').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Collaborator = typeof collaborators.$inferSelect;
export type NewCollaborator = typeof collaborators.$inferInsert;
