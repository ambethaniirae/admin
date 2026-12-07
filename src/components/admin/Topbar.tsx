import { Link, useLocation } from 'react-router-dom';
import { Menu, PanelLeftClose, PanelLeftOpen, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Breadcrumb } from './Breadcrumb';

const ROUTE_TITLES: Array<{ match: RegExp; title: string }> = [
  { match: /^\/admin\/dashboard$/, title: 'Dashboard Overview' },
  { match: /^\/admin\/users\/[^/]+$/, title: 'User Details' },
  { match: /^\/admin\/users$/, title: 'Users Management' },
  { match: /^\/admin\/posts\/create$/, title: 'Create Post' },
  { match: /^\/admin\/posts\/[^/]+\/edit$/, title: 'Edit Post' },
  { match: /^\/admin\/posts\/[^/]+$/, title: 'Post Details' },
  { match: /^\/admin\/posts$/, title: 'Posts Management' },
  { match: /^\/admin\/comments\/[^/]+$/, title: 'Comment Details' },
  { match: /^\/admin\/comments$/, title: 'Comments Moderation' },
  { match: /^\/admin\/comment-generator$/, title: 'Comment Generator' },
  { match: /^\/admin\/homepage$/, title: 'Homepage CMS' },
  { match: /^\/admin\/about$/, title: 'About Module' },
  { match: /^\/admin\/gallery$/, title: 'Gallery Module' },
  { match: /^\/admin\/rates$/, title: 'Rates Module' },
  { match: /^\/admin\/deposit-policy$/, title: 'Deposit Policy Module' },
  { match: /^\/admin\/contract$/, title: 'Contract Module' },
  { match: /^\/admin\/private-delights-profile$/, title: 'Private Delights Profile' },
  { match: /^\/admin\/profile$/, title: 'Admin Profile' },
  { match: /^\/admin\/settings$/, title: 'Dashboard Settings' },
];

interface TopbarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
}

export function Topbar({ collapsed, onToggleCollapse, onOpenMobile }: TopbarProps) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const currentTitle =
    ROUTE_TITLES.find((entry) => entry.match.test(pathname))?.title || 'Admin Dashboard';

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:inline-flex"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{currentTitle}</h1>
          <Breadcrumb />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <Link
            to="/admin/profile"
            className="hidden items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-1.5 transition-colors hover:bg-slate-50 sm:flex"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-slate-900">{user.name}</p>
              <p className="text-[11px] capitalize text-slate-500">{user.role}</p>
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
