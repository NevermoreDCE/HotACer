import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../services/api';

describe('api client interceptors', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('adds bearer token from localStorage in request interceptor', async () => {
    window.localStorage.setItem('auth_token', 'token-123');

    const requestManager = apiClient.interceptors.request as unknown as {
      handlers: Array<{ fulfilled: (config: { headers: Record<string, string> }) => { headers: Record<string, string> } }>;
    };

    const config = await requestManager.handlers[0].fulfilled({ headers: {} });

    expect(config.headers.Authorization).toBe('Bearer token-123');
  });

  it('does not add bearer token when none exists', async () => {
    const requestManager = apiClient.interceptors.request as unknown as {
      handlers: Array<{ fulfilled: (config: { headers: Record<string, string> }) => { headers: Record<string, string> } }>;
    };

    const config = await requestManager.handlers[0].fulfilled({ headers: {} });
    expect(config.headers.Authorization).toBeUndefined();
  });

  it('clears token on unauthorized response interceptor', async () => {
    window.localStorage.setItem('auth_token', 'token-123');

    const responseManager = apiClient.interceptors.response as unknown as {
      handlers: Array<{ rejected: (error: { response?: { status?: number } }) => Promise<never> }>;
    };

    await expect(responseManager.handlers[0].rejected({ response: { status: 401 } })).rejects.toBeTruthy();
    expect(window.localStorage.getItem('auth_token')).toBeNull();
  });

  it('keeps token on non-401 response errors', async () => {
    window.localStorage.setItem('auth_token', 'token-123');

    const responseManager = apiClient.interceptors.response as unknown as {
      handlers: Array<{ rejected: (error: { response?: { status?: number } }) => Promise<never> }>;
    };

    await expect(responseManager.handlers[0].rejected({ response: { status: 500 } })).rejects.toBeTruthy();
    expect(window.localStorage.getItem('auth_token')).toBe('token-123');
  });
});
