import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ArrowRight,
  Home,
  Info,
  Image,
  DollarSign,
  ShieldCheck,
  FileSignature,
  Star,
} from 'lucide-react';
import { userService } from '../../../services/userService';
import { Loading } from '../../../components/shared/Loading';
import type { User } from '../../../types';

interface OverviewStats {
  totalUsers: number;
  recentUsers: User[];
}

const SITE_MODULE_LINKS = [
  { label: 'Homepage', to: '/admin/homepage', icon: Home, accent: 'bg-indigo-50 text-indigo-600' },
  { label: 'About', to: '/admin/about', icon: Info, accent: 'bg-sky-50 text-sky-600' },
  { label: 'Gallery', to: '/admin/gallery', icon: Image, accent: 'bg-emerald-50 text-emerald-600' },
  { label: 'Rates', to: '/admin/rates', icon: DollarSign, accent: 'bg-amber-50 text-amber-600' },
  { label: 'Deposit Policy', to: '/admin/deposit-policy', icon: ShieldCheck, accent: 'bg-violet-50 text-violet-600' },
  { label: 'Contract', to: '/admin/contract', icon: FileSignature, accent: 'bg-rose-50 text-rose-600' },
  { label: 'Private Delights', to: '/admin/private-delights-profile', icon: Star, accent: 'bg-teal-50 text-teal-600' },
];

export function DashboardPage() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      setLoading(true);
      setError('');
      try {
        const usersRes = await userService.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' });

        if (!active) return;

        setStats({
          totalUsers: usersRes.meta?.total ?? usersRes.data.length,
          recentUsers: usersRes.data,
        });
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load dashboard statistics');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadOverview();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loading label="Loading dashboard metrics..." />;
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Unable to load overview data.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to="/admin/users"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Users
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{stats.totalUsers}</p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 opacity-80 group-hover:opacity-100">
            Manage <ArrowRight className="h-3.5 w-3.5" />
          </p>
        </Link>
      </section>

      {/* Site modules & Recent users */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Users</h2>
            <Link to="/admin/users" className="text-xs font-semibold text-indigo-600 hover:underline">
              View all
            </Link>
          </div>

          {stats.recentUsers.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No users found.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.recentUsers.map((user) => (
                <li key={user._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/users/${user._id}`}
                      className="block truncate text-sm font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {user.name}
                    </Link>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                    {user.role}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-semibold text-slate-900">Site Modules</h2>
          <p className="mt-1 text-xs text-slate-500">Quick access to manage your site content</p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SITE_MODULE_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition-colors hover:border-indigo-300 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.accent}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-slate-800">{item.label}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
