import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  CheckCircle2,
  MessageSquare,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { userService } from '../../../services/userService';
import { postService } from '../../../services/postService';
import { commentService } from '../../../services/commentService';
import { Loading } from '../../../components/shared/Loading';
import type { CommentItem, Post } from '../../../types';

interface OverviewStats {
  totalUsers: number;
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  archivedPosts: number;
  totalComments: number;
  pendingComments: number;
  approvedComments: number;
  recentPosts: Post[];
  recentComments: CommentItem[];
}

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
        const [
          usersRes,
          postsRes,
          publishedRes,
          draftRes,
          archivedRes,
          commentsRes,
          pendingCommentsRes,
        ] = await Promise.all([
          userService.getAll({ limit: 1 }),
          postService.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
          postService.getAll({ status: 'published', limit: 1 }),
          postService.getAll({ status: 'draft', limit: 1 }),
          postService.getAll({ status: 'archived', limit: 1 }),
          commentService.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
          commentService.getAll({ isApproved: 'false', limit: 1 }),
        ]);

        if (!active) return;

        const totalComments = commentsRes.meta?.total ?? commentsRes.data.length;
        const pendingComments = pendingCommentsRes.meta?.total ?? 0;

        setStats({
          totalUsers: usersRes.meta?.total ?? usersRes.data.length,
          totalPosts: postsRes.meta?.total ?? postsRes.data.length,
          publishedPosts: publishedRes.meta?.total ?? 0,
          draftPosts: draftRes.meta?.total ?? 0,
          archivedPosts: archivedRes.meta?.total ?? 0,
          totalComments,
          pendingComments,
          approvedComments: Math.max(totalComments - pendingComments, 0),
          recentPosts: postsRes.data,
          recentComments: commentsRes.data,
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

  const statCards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      accent: 'bg-indigo-50 text-indigo-600',
      to: '/admin/users',
    },
    {
      label: 'Total Posts',
      value: stats.totalPosts,
      icon: FileText,
      accent: 'bg-sky-50 text-sky-600',
      to: '/admin/posts',
    },
    {
      label: 'Published Posts',
      value: stats.publishedPosts,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600',
      to: '/admin/posts',
    },
    {
      label: 'Total Comments',
      value: stats.totalComments,
      icon: MessageSquare,
      accent: 'bg-violet-50 text-violet-600',
      to: '/admin/comments',
    },
    {
      label: 'Pending Comments',
      value: stats.pendingComments,
      icon: Clock,
      accent: 'bg-amber-50 text-amber-600',
      to: '/admin/comments',
    },
  ];

  const postTotalForBar = Math.max(stats.totalPosts, 1);
  const commentTotalForBar = Math.max(stats.totalComments, 1);

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 opacity-80 group-hover:opacity-100">
                Manage <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </Link>
          );
        })}
      </section>

      {/* Distribution charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-semibold text-slate-900">Post Status Distribution</h2>
          <p className="mt-1 text-xs text-slate-500">Breakdown of published, draft, and archived posts</p>

          <div className="mt-5 space-y-4">
            {[
              { label: 'Published', value: stats.publishedPosts, color: 'bg-emerald-500' },
              { label: 'Draft', value: stats.draftPosts, color: 'bg-amber-500' },
              { label: 'Archived', value: stats.archivedPosts, color: 'bg-slate-400' },
            ].map((item) => {
              const pct = Math.round((item.value / postTotalForBar) * 100);
              return (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="text-slate-500">
                      {item.value} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Comment Moderation Status</h2>
              <p className="mt-1 text-xs text-slate-500">Approved vs pending review queue</p>
            </div>
            <Link
              to="/admin/comment-generator"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Generator
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {[
              { label: 'Approved Comments', value: stats.approvedComments, color: 'bg-indigo-600' },
              { label: 'Pending Approval', value: stats.pendingComments, color: 'bg-amber-500' },
            ].map((item) => {
              const pct = Math.round((item.value / commentTotalForBar) * 100);
              return (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="text-slate-500">
                      {item.value} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Posts</h2>
            <Link to="/admin/posts" className="text-xs font-semibold text-indigo-600 hover:underline">
              View all
            </Link>
          </div>

          {stats.recentPosts.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No posts created yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.recentPosts.map((post) => (
                <li key={post._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/posts/${post._id}`}
                      className="block truncate text-sm font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {post.title}
                    </Link>
                    <p className="truncate text-xs text-slate-500">/{post.slug}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      post.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700'
                        : post.status === 'archived'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {post.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Comments</h2>
            <Link to="/admin/comments" className="text-xs font-semibold text-indigo-600 hover:underline">
              Moderate all
            </Link>
          </div>

          {stats.recentComments.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No comments yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.recentComments.map((item) => (
                <li key={item._id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/comments/${item._id}`}
                        className="truncate text-sm font-medium text-slate-900 hover:text-indigo-600"
                      >
                        {item.reviewerName}
                      </Link>
                      {item.isGenerated && (
                        <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700">
                          Demo
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{item.comment}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      item.isApproved
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {item.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
