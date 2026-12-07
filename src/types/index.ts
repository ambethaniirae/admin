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

export interface PostImage {
  url: string;
  alt?: string;
  caption?: string;
  order?: number;
}

export interface PostAttribute {
  label: string;
  value: string;
  order?: number;
}

export interface PostDonation {
  duration: string;
  amount: number;
  currency?: string;
  label?: string;
  notes?: string;
}

export interface PostScheduleItem {
  day: string;
  startTime?: string;
  endTime?: string;
  available?: boolean;
  notes?: string;
}

export interface PostCustomSection {
  title: string;
  slug?: string;
  content?: string;
  items?: Array<{ label?: string; value?: string }>;
  order?: number;
}

export interface Post {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  user?: Pick<User, '_id' | 'name' | 'email' | 'role'> | string;
  category?: string;
  status: 'draft' | 'published' | 'archived';
  header?: {
    bannerTitle?: string;
    subtitle?: string;
    badges?: string[];
  };
  mainImage?: PostImage;
  gallery?: PostImage[];
  profile?: {
    displayName?: string;
    tagline?: string;
    about?: string;
    location?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    contact?: {
      email?: string;
      phone?: string;
      website?: string;
      preferredContact?: string;
      socialLinks?: Array<{ platform: string; url: string }>;
    };
  };
  attributes?: PostAttribute[];
  paymentTypes?: string[];
  donations?: PostDonation[];
  availability?: {
    status?: string;
    notes?: string;
    advanceNotice?: string;
    incall?: boolean;
    outcall?: boolean;
  };
  schedule?: PostScheduleItem[];
  screening?: {
    required?: boolean;
    instructions?: string;
    acceptedMethods?: string[];
    notes?: string;
  };
  restrictionsAndPreferences?: {
    restrictions?: string[];
    preferences?: string[];
    notes?: string;
  };
  customSections?: PostCustomSection[];
  footer?: {
    disclaimer?: string;
    copyright?: string;
    notes?: string;
    links?: Array<{ label: string; url: string }>;
  };
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PostDetailPayload {
  post: Post;
  comments: CommentItem[];
  ratingSummary: {
    averageRating: number;
    reviewCount: number;
  };
  navigation: {
    previous: { _id: string; title: string; slug: string } | null;
    next: { _id: string; title: string; slug: string } | null;
  };
}

export interface CommentItem {
  _id: string;
  post: { _id: string; title: string; slug: string } | string;
  user?: { _id: string; name: string; email?: string } | null;
  reviewerName: string;
  comment: string;
  rating: number;
  isGenerated: boolean;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedCommentsSummary {
  postId: string;
  postTitle: string;
  requested: number;
  generated: number;
  skippedDuplicates: number;
  isApproved: boolean;
  isGenerated: boolean;
  comments: CommentItem[];
}

export interface SiteModuleItem {
  _id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}
