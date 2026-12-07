import { apiRequest, buildQueryString } from './api';
import type { Post, PostDetailPayload } from '../types';

export interface PostQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  category?: string;
  location?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const postService = {
  getAll: (params: PostQueryParams = {}) =>
    apiRequest<Post[]>(`/posts${buildQueryString({ ...params })}`),

  getById: (id: string) => apiRequest<PostDetailPayload>(`/posts/${id}`),

  getBySlug: (slug: string) => apiRequest<PostDetailPayload>(`/posts/slug/${slug}`),

  create: (payload: Partial<Post>) =>
    apiRequest<Post>('/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Partial<Post>) =>
    apiRequest<Post>(`/posts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  publish: (id: string) =>
    apiRequest<Post>(`/posts/${id}/publish`, {
      method: 'PATCH',
    }),

  archive: (id: string) =>
    apiRequest<Post>(`/posts/${id}/archive`, {
      method: 'PATCH',
    }),

  delete: (id: string) =>
    apiRequest<null>(`/posts/${id}`, {
      method: 'DELETE',
    }),
};
