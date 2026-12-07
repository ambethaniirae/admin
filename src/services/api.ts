import type { ApiResponse } from '../types';

export const TOKEN_STORAGE_KEY = 'admin_dashboard_token';
export const API_URL_STORAGE_KEY = 'admin_dashboard_api_url';

export const getApiBaseUrl = (): string => {
  const custom = localStorage.getItem(API_URL_STORAGE_KEY);
  return (custom || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '');
};

export class ApiError extends Error {
  statusCode: number;
  details: unknown;

  constructor(message: string, statusCode = 500, details: unknown = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const buildQueryString = (params: Record<string, string | number | boolean | undefined | null>): string => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
};

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  const { auth = true, headers = {}, ...rest } = options;
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (auth && token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    ...rest,
    headers: requestHeaders,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || (payload && payload.success === false)) {
    const message = payload?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload?.error || null);
  }

  return payload as ApiResponse<T>;
}
