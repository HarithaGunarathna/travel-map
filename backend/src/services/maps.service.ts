import { and, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../db';
import { maps, collaborators } from '../db/schema';
import type { Map, Collaborator } from '../db/schema';

export type MapWithCount = Map & { collaboratorCount: number };
export type MapWithCollaborators = Map & {
  collaborators: Collaborator[];
  collaboratorCount: number;
};

export interface CreateMapInput {
  name: string;
  description?: string | null;
  ownerId: string;
}

export interface UpdateMapInput {
  name?: string;
  description?: string | null;
}

// Maps owned by the user plus maps shared with them via collaborators,
// each annotated with a collaborator count. Sorted newest first.
export async function listMapsForUser(
  userId: string,
): Promise<MapWithCount[]> {
  const owned = await db.select().from(maps).where(eq(maps.ownerId, userId));

  const shared = await db
    .select({ map: maps })
    .from(collaborators)
    .innerJoin(maps, eq(collaborators.mapId, maps.id))
    .where(eq(collaborators.userId, userId));

  const byId = new Map<string, Map>();
  for (const m of owned) byId.set(m.id, m);
  for (const row of shared) byId.set(row.map.id, row.map);
  const list = [...byId.values()];

  const ids = list.map((m) => m.id);
  const counts = ids.length
    ? await db
        .select({
          mapId: collaborators.mapId,
          count: sql<number>`count(*)::int`,
        })
        .from(collaborators)
        .where(inArray(collaborators.mapId, ids))
        .groupBy(collaborators.mapId)
    : [];
  const countByMap = new Map(counts.map((c) => [c.mapId, c.count]));

  return list
    .map((m) => ({ ...m, collaboratorCount: countByMap.get(m.id) ?? 0 }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function createMap(
  input: CreateMapInput,
): Promise<MapWithCount> {
  const [created] = await db
    .insert(maps)
    .values({
      name: input.name,
      description: input.description ?? null,
      ownerId: input.ownerId,
    })
    .returning();

  return { ...created, collaboratorCount: 0 };
}

export async function getMapById(
  id: string,
): Promise<MapWithCollaborators | undefined> {
  const [map] = await db.select().from(maps).where(eq(maps.id, id));
  if (!map) return undefined;

  const mapCollaborators = await db
    .select()
    .from(collaborators)
    .where(eq(collaborators.mapId, id));

  return {
    ...map,
    collaborators: mapCollaborators,
    collaboratorCount: mapCollaborators.length,
  };
}

export async function updateMap(
  id: string,
  input: UpdateMapInput,
): Promise<Map | undefined> {
  const [updated] = await db
    .update(maps)
    .set({
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(maps.id, id))
    .returning();

  return updated;
}

export async function deleteMap(id: string): Promise<void> {
  await db.delete(maps).where(eq(maps.id, id));
}

// Exposed for tests / future collaborator management.
export async function addCollaborator(input: {
  mapId: string;
  userId: string;
  role: 'editor' | 'viewer';
}): Promise<Collaborator> {
  const [created] = await db
    .insert(collaborators)
    .values(input)
    .returning();
  return created;
}

// Kept for parity with future filters; not yet used by routes.
export async function isOwnerOrCollaborator(
  mapId: string,
  userId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: maps.id })
    .from(maps)
    .where(and(eq(maps.id, mapId), eq(maps.ownerId, userId)));
  if (row) return true;

  const [collab] = await db
    .select({ id: collaborators.id })
    .from(collaborators)
    .where(
      and(
        eq(collaborators.mapId, mapId),
        eq(collaborators.userId, userId),
      ),
    );
  return Boolean(collab);
}
