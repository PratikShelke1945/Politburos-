export type DataMode = 'mock' | 'api';

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
const rawDataMode = (import.meta.env.VITE_DATA_MODE as string | undefined)?.trim();

export const API_CONFIG = {
  /** Base URL for the future Spring Boot REST API (no trailing slash). */
  baseUrl: (rawBaseUrl && rawBaseUrl.length > 0 ? rawBaseUrl : 'http://localhost:8080').replace(
    /\/+$/,
    ''
  ),
  /** "mock" uses localStorage seed data; switch to "api" when Spring Boot is live. */
  dataMode: (rawDataMode === 'api' ? 'api' : 'mock') as DataMode,
  timeoutMs: 10_000,
} as const;

export const API_ENDPOINTS = {
  auth: {
    session: '/api/auth/me',
    loginEmail: '/api/auth/login',
    registerMember: '/api/auth/register',
    logout: '/api/auth/logout',
  },
  events: {
    list: '/api/events',
    detail: (eventId: string) => `/api/events/${eventId}`,
    myEvents: '/api/events/mine',
    rsvp: (eventId: string) => `/api/events/${eventId}/rsvp`,
  },
  host: {
    events: '/api/host/events',
    eventById: (eventId: string) => `/api/host/events/${eventId}`,
    cancelEvent: (eventId: string) => `/api/host/events/${eventId}/cancel`,
    attendees: (eventId: string) => `/api/host/events/${eventId}/attendees`,
    apply: '/api/host-applications',
  },
  admin: {
    hostApplications: '/api/admin/host-applications',
    approveHost: (applicationId: string) =>
      `/api/admin/host-applications/${applicationId}/approve`,
    rejectHost: (applicationId: string) =>
      `/api/admin/host-applications/${applicationId}/reject`,
  },
} as const;

export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_CONFIG.baseUrl}${normalizedPath}`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

  try {
    const response = await fetch(buildApiUrl(path), {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      ...options,
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(errorText || `API request failed (${response.status})`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}
