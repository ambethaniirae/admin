import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Overview',
  users: 'Users',
  posts: 'Posts',
  create: 'Create',
  edit: 'Edit',
  comments: 'Comments',
  'comment-generator': 'Comment Generator',
  homepage: 'Homepage',
  about: 'About',
  gallery: 'Gallery',
  rates: 'Rates',
  'deposit-policy': 'Deposit Policy',
  contract: 'Contract',
  'private-delights-profile': 'Private Delights Profile',
  profile: 'Profile',
  settings: 'Settings',
};

const formatSegment = (segment: string): string => {
  if (SEGMENT_LABELS[segment]) {
    return SEGMENT_LABELS[segment];
  }
  if (/^[0-9a-fA-F]{24}$/.test(segment)) {
    return 'Details';
  }
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export function Breadcrumb() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
      {segments.map((segment, index) => {
        const to = `/${segments.slice(0, index + 1).join('/')}`;
        const isLast = index === segments.length - 1;
        const label = formatSegment(segment);

        return (
          <span key={to} className="inline-flex items-center gap-1.5">
            {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
            {isLast ? (
              <span className="font-medium text-slate-800">{label}</span>
            ) : (
              <Link to={segment === 'admin' ? '/admin/dashboard' : to} className="hover:text-indigo-600">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
