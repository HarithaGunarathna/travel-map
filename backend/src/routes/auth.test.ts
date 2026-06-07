import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

// Mock the Supabase client used by the auth middleware.
const getUser = vi.fn();
vi.mock('../lib/supabase', () => ({
  supabase: { auth: { getUser: (token: string) => getUser(token) } },
}));

import { createApp } from '../app';

const app = createApp();

describe('GET /api/auth/me', () => {
  beforeEach(() => {
    getUser.mockReset();
  });

  it('returns 401 when no token is provided', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(getUser).not.toHaveBeenCalled();
  });

  it('returns 401 when the token is invalid', async () => {
    getUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'invalid token' },
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer bad-token');

    expect(res.status).toBe(401);
  });

  it('returns the authenticated user with a valid token', async () => {
    const user = { id: 'user-1', email: 'traveler@example.com' };
    getUser.mockResolvedValue({ data: { user }, error: null });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer good-token');

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual(user);
    expect(getUser).toHaveBeenCalledWith('good-token');
  });
});

describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await request(createApp()).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
