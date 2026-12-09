export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  isBlock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteModuleItem {
  _id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}
