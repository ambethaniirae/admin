import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Eye, Pencil, Globe, Archive, Trash2, Star } from 'lucide-react';
import { postService } from '../../../services/postService';
import { useToast } from '../../../context/ToastContext';
import { DataTable, type Column } from '../../../components/shared/DataTable';
import { Pagination } from '../../../components/shared/Pagination';
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog';
import type { PaginationMeta, Post } from '../../../types';

export function PostsPage() {
  const { showToast } = useToast();

  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await postService.getAll({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
      });
      setPosts(response.data);
      if (response.meta) setMeta(response.meta);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to fetch posts', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, showToast]);

  useEffect(() => {
    void fetchPosts();
  }, [fetchPosts]);

  const handlePublishToggle = async (post: Post) => {
    try {
      if (post.status === 'published') {
        await postService.archive(post._id);
        showToast(`"${post.title}" archived`, 'success');
      } else {
        await postService.publish(post._id);
        showToast(`"${post.title}" published`, 'success');
      }
      void fetchPosts();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await postService.delete(deleteTarget._id);
      showToast('Post deleted successfully', 'success');
      setDeleteTarget(null);
      void fetchPosts();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete post', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<Post>[] = [
    {
      key: 'title',
      header: 'Post',
      render: (p) => (
        <div>
          <Link to={`/admin/posts/${p._id}`} className="font-medium text-slate-900 hover:text-indigo-600">
            {p.title}
          </Link>
          <p className="text-xs text-slate-500">/{p.slug}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (p) => <span className="capitalize text-slate-600">{p.category || 'general'}</span>,
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (p) => (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {p.averageRating?.toFixed(1) || '0.0'} ({p.reviewCount || 0})
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
            p.status === 'published'
              ? 'bg-emerald-50 text-emerald-700'
              : p.status === 'archived'
                ? 'bg-slate-100 text-slate-600'
                : 'bg-amber-50 text-amber-700'
          }`}
        >
          {p.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex items-center justify-end gap-1.5 sm:justify-start">
          <Link
            to={`/admin/posts/${p._id}`}
            title="View post"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <Link
            to={`/admin/posts/${p._id}/edit`}
            title="Edit post"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => handlePublishToggle(p)}
            title={p.status === 'published' ? 'Archive post' : 'Publish post'}
            className={`rounded-lg border border-slate-200 p-1.5 ${
              p.status === 'published'
                ? 'text-amber-600 hover:bg-amber-50'
                : 'text-emerald-600 hover:bg-emerald-50'
            }`}
          >
            {p.status === 'published' ? <Archive className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(p)}
            title="Delete post"
            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, location, category..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <Link
          to="/admin/posts/create"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Create Post
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <DataTable
          caption="Posts list"
          columns={columns}
          data={posts}
          rowKey={(p) => p._id}
          loading={loading}
          emptyMessage="No posts found."
        />
        <Pagination meta={meta} onPageChange={setPage} />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Post?"
        description={`Permanently delete "${deleteTarget?.title}" and all associated comments?`}
        confirmLabel="Delete Post"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
