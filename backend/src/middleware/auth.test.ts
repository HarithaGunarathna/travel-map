import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';

// Mock the Supabase client before importing the middleware.
const getUser = vi.fn();
vi.mock('../lib/supabase', () => ({
  supabase: { auth: { getUser: (token: string) => getUser(token) } },
}));

import { requireAuth } from './auth';

function mockResponse(): Response {
  const res: Partial<Response> = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res as Response;
}

describe('requireAuth', () => {
  beforeEach(() => {
    getUser.mockReset();
  });

  it('returns 401 when the Authorization header is missing', async () => {
    const req = { headers: {} } as Request;
    const res = mockResponse();
    const next = vi.fn() as NextFunction;

    await requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
    expect(getUser).not.toHaveBeenCalled();
  });

  it('returns 401 when the header is not a Bearer token', async () => {
    const req = { headers: { authorization: 'Basic abc123' } } as Request;
    const res = mockResponse();
    const next = vi.fn() as NextFunction;

    await requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when Supabase rejects the token', async () => {
    getUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'invalid token' },
    });
    const req = {
      headers: { authorization: 'Bearer bad-token' },
    } as Request;
    const res = mockResponse();
    const next = vi.fn() as NextFunction;

    await requireAuth(req, res, next);

    expect(getUser).toHaveBeenCalledWith('bad-token');
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches the user and calls next when the token is valid', async () => {
    const user = { id: 'user-1', email: 'traveler@example.com' };
    getUser.mockResolvedValue({ data: { user }, error: null });
    const req = {
      headers: { authorization: 'Bearer good-token' },
    } as Request;
    const res = mockResponse();
    const next = vi.fn() as NextFunction;

    await requireAuth(req, res, next);

    expect(getUser).toHaveBeenCalledWith('good-token');
    expect(req.user).toEqual(user);
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });
});
