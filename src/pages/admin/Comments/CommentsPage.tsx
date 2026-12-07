import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Trash2, Eye, Star, Sparkles } from 'lucide-react';
import { commentService } from '../../../services/commentService';
import { postService } from '../../../services/postService';
import { useToast } from '../../../context/ToastContext';
import { DataTable, type Column } from '../../../components/shared/DataTable';
import { Pagination } from '../../../components/shared/Pagination';
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog';
import type { CommentItem, PaginationMeta, Post } from '../../../types';

export function CommentsPage() {
  const { showToast } = useToast();

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [postFilter, setPostFilter] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('');
  const [generatedFilter, setGeneratedFilter] = useState('');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState<CommentItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    void postService
      .getAll({ limit: 100 })
      .then((res) => setPosts(res.data))
      .catch(() => {});
  }, []);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await commentService.getAll({
        page,
        limit: 10,
        postId: postFilter || undefined,
        isApproved: approvalFilter || undefined,
        isGenerated: generatedFilter || undefined,
      });
      setComments(response.data);
      if (response.meta) setMeta(response.meta);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to fetch comments', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, postFilter, approvalFilter, generatedFilter, showToast]);

  useEffect(() => {
    void fetchComments();
  }, [fetchComments]);

  const handleApprove = async (item: CommentItem) => {
    try {
      await commentService.approve(item._id);
      showToast('Comment approved', 'success');
      void fetchComments();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to approve comment', 'error');
    }
  };

  const handleReject = async (item: CommentItem) => {
    try {
      await commentService.reject(item._id);
      showToast('Comment rejected', 'info');
      void fetchComments();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to reject comment', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await commentService.delete(deleteTarget._id);
      showToast('Comment deleted', 'success');
      setDeleteTarget(null);
      void fetchComments();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete comment', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<CommentItem>[] = [
    {
      key: 'reviewer',
      header: 'Reviewer',
      render: (c) => (
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-slate-900">{c.reviewerName}</span>
            {c.isGenerated && (
              <span className="inline-flex items-center gap-0.5 rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700">
                <Sparkles className="h-2.5 w-2.5" />
                Generated
              </span>
            )}
          </div>
          <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">{c.comment}</p>
        </div>
      ),
    },
    {
      key: 'post',
      header: 'Post',
      render: (c) => (
        <span className="text-xs font-medium text-slate-700">
          {typeof c.post === 'object' && c.post ? c.post.title : String(c.post)}
        </span>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (c) => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {c.rating}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
            c.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
          }`}
        >
          {c.isApproved ? 'Approved' : 'Pending'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div className="flex items-center justify-end gap-1.5 sm:justify-start">
          <Link
            to={`/admin/comments/${c._id}`}
            title="View details"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
          >
            <Eye className="h-4 w-4" />
          </Link>
          {!c.isApproved && (
            <button
              type="button"
              onClick={() => handleApprove(c)}
              title="Approve comment"
              className="rounded-lg border border-slate-200 p-1.5 text-emerald-600 hover:bg-emerald-50"
            >
              <Check className="h-4 w-4" />
            </button>
          )}
          {c.isApproved && (
            <button
              type="button"
              onClick={() => handleReject(c)}
              title="Reject / Unpublish comment"
              className="rounded-lg border border-slate-200 p-1.5 text-amber-600 hover:bg-amber-50"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(c)}
            title="Delete comment"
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by post"
            value={postFilter}
            onChange={(e) => {
              setPostFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Posts</option>
            {posts.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by approval"
            value={approvalFilter}
            onChange={(e) => {
              setApprovalFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Approval Statuses</option>
            <option value="true">Approved</option>
            <option value="false">Pending</option>
          </select>

          <select
            aria-label="Filter by origin"
            value={generatedFilter}
            onChange={(e) => {
              setGeneratedFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Sources</option>
            <option value="true">Generated / Demo</option>
            <option value="false">User Submitted</option>
          </select>
        </div>

        <Link
          to="/admin/comment-generator"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Sparkles className="h-4 w-4" />
          Open Generator
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <DataTable
          caption="Comments moderation queue"
          columns={columns}
          data={comments}
          rowKey={(c) => c._id}
          loading={loading}
          emptyMessage="No comments found."
        />
        <Pagination meta={meta} onPageChange={setPage} />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Comment?"
        description={`Permanently delete the comment by "${deleteTarget?.reviewerName}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
