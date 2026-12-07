import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  MessageSquare,
  Sparkles,
  UserCircle,
  Settings,
  Info,
  Image,
  DollarSign,
  ShieldCheck,
  FileSignature,
  Star,
  Home,
  X,
  LogOut,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Dashboard',
    items: [{ label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard }],
  },
  {
    heading: 'Management',
    items: [
      { label: 'Users', to: '/admin/users', icon: Users },
      { label: 'Posts', to: '/admin/posts', icon: FileText },
      { label: 'Comments', to: '/admin/comments', icon: MessageSquare },
    ],
  },
  {
    heading: 'Content Management',
    items: [{ label: 'Comment Generator', to: '/admin/comment-generator', icon: Sparkles }],
  },
  {
    heading: 'Site Modules',
    items: [
      { label: 'Homepage', to: '/admin/homepage', icon: Home },
      { label: 'About', to: '/admin/about', icon: Info },
      { label: 'Gallery', to: '/admin/gallery', icon: Image },
      { label: 'Rates', to: '/admin/rates', icon: DollarSign },
      { label: 'Deposit Policy', to: '/admin/deposit-policy', icon: ShieldCheck },
      { label: 'Contract', to: '/admin/contract', icon: FileSignature },
      { label: 'Private Delights', to: '/admin/private-delights-profile', icon: Star },
    ],
  },
  {
    heading: 'Account',
    items: [
      { label: 'Profile', to: '/admin/profile', icon: UserCircle },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ collapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const { user, logout } = useAuth();

  const renderContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col bg-slate-900 text-slate-200">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow">
            AD
          </div>
          {!isCompact && (
            <div className="truncate">
              <p className="truncate text-sm font-semibold text-white">Admin Panel</p>
              <p className="truncate text-xs text-slate-400">Dynamic CMS</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav aria-label="Admin navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            {!isCompact && (
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {group.heading}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onCloseMobile}
                      title={isCompact ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        } ${isCompact ? 'justify-center px-2' : ''}`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!isCompact && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Admin profile & logout */}
      <div className="border-t border-slate-800 p-3">
        {!isCompact && user && (
          <div className="mb-2.5 flex items-center gap-2.5 rounded-lg bg-slate-800/60 px-2.5 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-slate-400">{user.email}</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={logout}
          title={isCompact ? 'Logout' : undefined}
          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-rose-600/20 hover:text-rose-300 ${
            isCompact ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCompact && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-800 transition-all duration-200 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        {renderContent(collapsed)}
      </aside>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-2xl">{renderContent(false)}</aside>
        </div>
      )}
    </>
  );
}
