import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { InternalAxiosRequestConfig } from 'axios';

const getSession = vi.fn();
vi.mock('./supabase', () => ({
  supabase: { auth: { getSession: () => getSession() } },
}));

import api from './axios';

// Reach into the registered request interceptor to exercise it directly.
type Fulfilled = (
  config: InternalAxiosRequestConfig,
) => Promise<InternalAxiosRequestConfig>;

function getRequestInterceptor(): Fulfilled {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handlers = (api.interceptors.request as any).handlers;
  return handlers[0].fulfilled;
}

function makeConfig(): InternalAxiosRequestConfig {
  return { headers: {} } as InternalAxiosRequestConfig;
}

describe('axios request interceptor', () => {
  beforeEach(() => {
    getSession.mockReset();
  });

  it('attaches the Bearer token when a session exists', async () => {
    getSession.mockResolvedValue({
      data: { session: { access_token: 'token-123' } },
    });

    const config = await getRequestInterceptor()(makeConfig());

    expect(config.headers.Authorization).toBe('Bearer token-123');
  });

  it('leaves the header unset when there is no session', async () => {
    getSession.mockResolvedValue({ data: { session: null } });

    const config = await getRequestInterceptor()(makeConfig());

    expect(config.headers.Authorization).toBeUndefined();
  });
});
