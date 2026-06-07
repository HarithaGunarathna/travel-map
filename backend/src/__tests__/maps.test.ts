import { describe, it, expect, afterAll, vi } from 'vitest';
import request from 'supertest';
import { inArray } from 'drizzle-orm';

// Mock Supabase auth: the bearer token IS the user id. This lets us
// authenticate as different users without a real Supabase instance.
vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: async (token: string) => {
        if (!token) {
          return { data: { user: null }, error: { message: 'no token' } };
        }
        return {
          data: { user: { id: token, email: `${token}@example.com` } },
          error: null,
        };
      },
    },
  },
}));

import { createApp } from '../app';
import { db } from '../db';
import { maps } from '../db/schema';

const app = createApp();

// Unique owners per run so cleanup never touches real data.
const stamp = Date.now();
const OWNER_A = `test-owner-a-${stamp}`;
const OWNER_B = `test-owner-b-${stamp}`;

const createdMapIds: string[] = [];

function asUser(userId: string) {
  return { Authorization: `Bearer ${userId}` };
}

afterAll(async () => {
  if (createdMapIds.length) {
    await db.delete(maps).where(inArray(maps.id, createdMapIds));
  }
});

async function createMap(owner: string, name: string, description?: string) {
  const res = await request(app)
    .post('/api/maps')
    .set(asUser(owner))
    .send({ name, description });
  if (res.body?.map?.id) createdMapIds.push(res.body.map.id);
  return res;
}

describe('Maps API', () => {
  it('rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/maps');
    expect(res.status).toBe(401);
  });

  it('POST /api/maps creates a map and returns it', async () => {
    const res = await createMap(OWNER_A, 'Summer in Italy', 'Coastal towns');
    expect(res.status).toBe(201);
    expect(res.body.map).toMatchObject({
      name: 'Summer in Italy',
      description: 'Coastal towns',
      ownerId: OWNER_A,
    });
    expect(res.body.map.id).toBeTruthy();
    expect(res.body.map.collaboratorCount).toBe(0);
  });

  it('POST /api/maps requires a name', async () => {
    const res = await request(app)
      .post('/api/maps')
      .set(asUser(OWNER_A))
      .send({ description: 'no name' });
    expect(res.status).toBe(400);
  });

  it('GET /api/maps returns only the authenticated user\'s maps', async () => {
    const a = await createMap(OWNER_A, 'A-only map');
    const b = await createMap(OWNER_B, 'B-only map');

    const res = await request(app).get('/api/maps').set(asUser(OWNER_A));
    expect(res.status).toBe(200);

    const ids = res.body.maps.map((m: { id: string }) => m.id);
    expect(ids).toContain(a.body.map.id);
    expect(ids).not.toContain(b.body.map.id);
    for (const m of res.body.maps) {
      expect(m.ownerId).toBe(OWNER_A);
    }
  });

  it('PATCH /api/maps/:id updates the map name (owner)', async () => {
    const created = await createMap(OWNER_A, 'Old name');
    const id = created.body.map.id;

    const res = await request(app)
      .patch(`/api/maps/${id}`)
      .set(asUser(OWNER_A))
      .send({ name: 'New name' });

    expect(res.status).toBe(200);
    expect(res.body.map.name).toBe('New name');
  });

  it('DELETE /api/maps/:id deletes the map (owner)', async () => {
    const created = await createMap(OWNER_A, 'To delete');
    const id = created.body.map.id;

    const del = await request(app)
      .delete(`/api/maps/${id}`)
      .set(asUser(OWNER_A));
    expect(del.status).toBe(204);

    const get = await request(app)
      .get(`/api/maps/${id}`)
      .set(asUser(OWNER_A));
    expect(get.status).toBe(404);
  });

  it('does not let a non-owner update a map', async () => {
    const created = await createMap(OWNER_A, 'Owned by A');
    const id = created.body.map.id;

    const res = await request(app)
      .patch(`/api/maps/${id}`)
      .set(asUser(OWNER_B))
      .send({ name: 'Hijacked' });

    expect(res.status).toBe(403);
  });

  it('does not let a non-owner delete a map', async () => {
    const created = await createMap(OWNER_A, 'Also owned by A');
    const id = created.body.map.id;

    const res = await request(app)
      .delete(`/api/maps/${id}`)
      .set(asUser(OWNER_B));

    expect(res.status).toBe(403);
  });
});
