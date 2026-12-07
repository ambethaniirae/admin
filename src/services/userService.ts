import { apiRequest, buildQueryString } from './api';
import type { User } from '../types';

export interface UserQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isBlock?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'user';
  isBlock?: boolean;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: 'admin' | 'user';
  isBlock?: boolean;
}

export const userService = {
  getAll: (params: UserQueryParams = {}) =>
    apiRequest<User[]>(`/users${buildQueryString({ ...params })}`),

  getById: (id: string) => apiRequest<User>(`/users/${id}`),

  create: (payload: CreateUserPayload) =>
    apiRequest<User>('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: UpdateUserPayload) =>
    apiRequest<User>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  block: (id: string) =>
    apiRequest<User>(`/users/${id}/block`, {
      method: 'PATCH',
    }),

  unblock: (id: string) =>
    apiRequest<User>(`/users/${id}/unblock`, {
      method: 'PATCH',
    }),

  delete: (id: string) =>
    apiRequest<null>(`/users/${id}`, {
      method: 'DELETE',
    }),
};
