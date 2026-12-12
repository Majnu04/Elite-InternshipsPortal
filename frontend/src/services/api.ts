const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const TOKEN_KEY = 'eds_access_token';
const REFRESH_KEY = 'eds_refresh_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredTokens(accessToken: string, refreshToken?: string): void {
  localStorage.setItem(TOKEN_KEY, accessToken);
  if (refreshToken) {
    localStorage.setItem(REFRESH_KEY, refreshToken);
  }
}

export function clearStoredTokens(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let refreshInFlight: Promise<string | null> | null = null;

async function tryRefreshToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  const refreshToken = localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return null;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) return null;
      const json = await res.json();
      if (json?.data?.accessToken) {
        setStoredTokens(json.data.accessToken, json.data.refreshToken);
        return json.data.accessToken as string;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {}
): Promise<T> {
  const { skipAuthRefresh, headers, body, ...rest } = options;
  const token = getStoredToken();

  const isFormData = body instanceof FormData;
  const mergedHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string> | undefined),
  };

  let res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers: mergedHeaders,
    body,
    credentials: 'include',
  });

  if (res.status === 401 && !skipAuthRefresh) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      mergedHeaders.Authorization = `Bearer ${refreshed}`;
      res = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...rest,
        headers: mergedHeaders,
        body,
        credentials: 'include',
      });
    }
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      res.status,
      json.message || `Request failed (${res.status})`,
      json.code,
      json.details
    );
  }
  return json as T;
}

export async function downloadProtectedFile(
  endpoint: string,
  filename: string,
  inline = false
): Promise<void> {
  // Open target tab synchronously on click so mobile/desktop browsers do not popup-block PDF previews
  const previewWindow = inline ? window.open('', '_blank') : null;
  if (previewWindow) {
    previewWindow.opener = null;
  }

  const doFetch = async (authToken: string | null) =>
    fetch(`${API_BASE_URL}${endpoint}${inline ? '?inline=true' : ''}`, {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      credentials: 'include',
    });

  try {
    let token = getStoredToken();
    let res = await doFetch(token);

    if (res.status === 401) {
      const refreshed = await tryRefreshToken();
      if (refreshed) {
        token = refreshed;
        res = await doFetch(token);
      }
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new ApiError(res.status, err.message || 'Unable to download file');
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    if (inline && previewWindow && !previewWindow.closed) {
      previewWindow.location.href = url;
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (err) {
    if (previewWindow && !previewWindow.closed) {
      previewWindow.close();
    }
    throw err;
  }
}

export { API_BASE_URL };
