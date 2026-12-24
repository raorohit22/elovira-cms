import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiClient, configureAuthHandlers } from '../api-client';

describe('apiClient 401 handling', () => {
  const onSessionExpired = vi.fn();
  const onSessionRefreshed = vi.fn();

  beforeEach(() => {
    vi.restoreAllMocks();
    onSessionExpired.mockReset();
    onSessionRefreshed.mockReset();
    configureAuthHandlers({
      getAccessToken: () => null,
      onSessionRefreshed,
      onSessionExpired,
    });
  });

  it('preserves server error message on /iam/login 401 without calling onSessionExpired', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({ statusCode: 401, message: 'Invalid login credentials' }),
            { status: 401, headers: { 'Content-Type': 'application/json' } },
          ),
        ),
      ),
    );

    await expect(
      apiClient.post('/iam/login', { email: 'admin@elovira.dev', password: 'wrong' }),
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid login credentials',
    });

    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('triggers onSessionExpired when a protected endpoint returns 401 and refresh fails', async () => {
    const fakeWindow = { location: { pathname: '/dashboard', href: '' } };
    vi.stubGlobal('window', fakeWindow);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify({ statusCode: 401, message: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      ),
    );

    await expect(apiClient.get('/iam/me')).rejects.toMatchObject({
      statusCode: 401,
      message: 'Unauthorized — session expired',
    });

    expect(onSessionExpired).toHaveBeenCalledTimes(1);
    expect(fakeWindow.location.href).toBe('/login');
  });
});
