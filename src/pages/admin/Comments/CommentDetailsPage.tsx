import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X, Trash2, Star, Sparkles } from 'lucide-react';
import { commentService } from '../../../services/commentService';
import { useToast } from '../../../context/ToastContext';
import { Loading } from '../../../components/shared/Loading';
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog';
import type { CommentItem } from '../../../types';

export function CommentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [comment, setComment] = useState<CommentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadComment = async (commentId: string) => {
    setLoading(true);
    try {
      const response = await commentService.getById(commentId);
      setComment(response.data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load comment', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) void loadComment(id);
  }, [id]);

  const handleToggleApproval = async () => {
    if (!comment) return;
    try {
      const res = comment.isApproved
        ? await commentService.reject(comment._id)
        : await commentService.approve(comment._id);
      setComment(res.data.comment);
      showToast(comment.isApproved ? 'Comment rejected' : 'Comment approved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update approval', 'error');
    }
  };

  const handleDelete = async () => {
    if (!comment) return;
    setDeleting(true);
    try {
      await commentService.delete(comment._id);
      showToast('Comment deleted', 'success');
      navigate('/admin/comments');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete comment', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading label="Loading comment details..." />;

  if (!comment) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">Comment not found.</p>
        <Link to="/admin/comments" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">
          Back to Comments
        </Link>
      </div>
    );
  }

  const postTitle = typeof comment.post === 'object' && comment.post ? comment.post.title : String(comment.post);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/comments"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Comments
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleApproval}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
              comment.isApproved
                ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            {comment.isApproved ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
            {comment.isApproved ? 'Reject / Unpublish' : 'Approve'}
          </button>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">{comment.reviewerName}</h2>
              {comment.isGenerated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                  <Sparkles className="h-3 w-3" />
                  Generated / Demo
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">Post: {postTitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {comment.rating} / 5
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                comment.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
              }`}
            >
              {comment.isApproved ? 'Approved' : 'Pending Approval'}
            </span>
          </div>
        </div>

        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{comment.comment}</p>

        <div className="border-t border-slate-100 pt-4 text-xs text-slate-500">
          Created: {new Date(comment.createdAt).toLocaleString()}
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Comment?"
        description="Are you sure you want to permanently delete this comment?"
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
