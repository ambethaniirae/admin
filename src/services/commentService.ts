import { apiRequest, buildQueryString } from './api';
import type { CommentItem, GeneratedCommentsSummary } from '../types';

export interface CommentQueryParams {
  page?: number;
  limit?: number;
  postId?: string;
  isApproved?: string;
  isGenerated?: string;
  rating?: number | string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const commentService = {
  getAll: (params: CommentQueryParams = {}) =>
    apiRequest<CommentItem[]>(`/comments${buildQueryString({ ...params })}`),

  getById: (id: string) => apiRequest<CommentItem>(`/comments/${id}`),

  getByPostId: (postId: string, params: { page?: number; limit?: number; includeUnapproved?: boolean } = {}) =>
    apiRequest<{ comments: CommentItem[]; ratingSummary: { averageRating: number; reviewCount: number } }>(
      `/comments/post/${postId}${buildQueryString({ ...params })}`
    ),

  approve: (id: string) =>
    apiRequest<{ comment: CommentItem; ratingSummary: { averageRating: number; reviewCount: number } }>(
      `/comments/${id}/approve`,
      { method: 'PATCH' }
    ),

  reject: (id: string) =>
    apiRequest<{ comment: CommentItem; ratingSummary: { averageRating: number; reviewCount: number } }>(
      `/comments/${id}/reject`,
      { method: 'PATCH' }
    ),

  delete: (id: string) =>
    apiRequest<null>(`/comments/${id}`, {
      method: 'DELETE',
    }),

  generate: (payload: { postId: string; limit: number }) =>
    apiRequest<GeneratedCommentsSummary>('/comments/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
