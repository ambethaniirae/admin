import { apiRequest } from './api';

export type SiteModuleEndpoint =
  | 'homepage'
  | 'about'
  | 'gallery'
  | 'rates'
  | 'deposit-policy'
  | 'contract'
  | 'private-delights-profile';

export const createSiteModuleService = <T extends { _id: string } = Record<string, unknown> & { _id: string }>(
  endpoint: SiteModuleEndpoint
) => ({
  getAll: () => apiRequest<T[]>(`/${endpoint}`),

  getById: (id: string) => apiRequest<T>(`/${endpoint}/${id}`),

  create: (payload: Record<string, unknown>) =>
    apiRequest<T>(`/${endpoint}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Record<string, unknown>) =>
    apiRequest<T>(`/${endpoint}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  delete: (id: string) =>
    apiRequest<null>(`/${endpoint}/${id}`, {
      method: 'DELETE',
    }),
});
