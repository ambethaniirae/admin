import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Globe, Archive, Trash2, Star, MapPin } from 'lucide-react';
import { postService } from '../../../services/postService';
import { useToast } from '../../../context/ToastContext';
import { Loading } from '../../../components/shared/Loading';
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog';
import type { PostDetailPayload } from '../../../types';

export function PostDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [detail, setDetail] = useState<PostDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDetail = async (postId: string) => {
    setLoading(true);
    try {
      const response = await postService.getById(postId);
      setDetail(response.data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load post details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) void loadDetail(id);
  }, [id]);

  const handleToggleStatus = async () => {
    if (!detail) return;
    try {
      if (detail.post.status === 'published') {
        await postService.archive(detail.post._id);
        showToast('Post archived', 'success');
      } else {
        await postService.publish(detail.post._id);
        showToast('Post published', 'success');
      }
      await loadDetail(detail.post._id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to change status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!detail) return;
    setDeleting(true);
    try {
      await postService.delete(detail.post._id);
      showToast('Post deleted', 'success');
      navigate('/admin/posts');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete post', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading label="Loading post details..." />;

  if (!detail) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">Post not found.</p>
        <Link to="/admin/posts" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">
          Back to Posts
        </Link>
      </div>
    );
  }

  const { post, comments, ratingSummary } = detail;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/posts"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Posts
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/admin/posts/${post._id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </Link>
          <button
            type="button"
            onClick={handleToggleStatus}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            {post.status === 'published' ? <Archive className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
            {post.status === 'published' ? 'Archive' : 'Publish'}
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

      {/* Main summary card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{post.title}</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                  post.status === 'published'
                    ? 'bg-emerald-50 text-emerald-700'
                    : post.status === 'archived'
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-amber-50 text-amber-700'
                }`}
              >
                {post.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">Slug: /{post.slug}</p>
            {post.profile?.location && (
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {post.profile.location}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {ratingSummary.averageRating.toFixed(1)} ({ratingSummary.reviewCount} approved reviews)
          </div>
        </div>

        {post.description && <p className="mt-4 text-sm text-slate-700">{post.description}</p>}

        {post.mainImage?.url && (
          <img
            src={post.mainImage.url}
            alt={post.mainImage.alt || post.title}
            className="mt-4 h-64 w-full rounded-xl object-cover"
          />
        )}
      </div>

      {/* Attributes & Donations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-slate-900">Profile Attributes</h3>
          {post.attributes && post.attributes.length > 0 ? (
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              {post.attributes.map((attr, idx) => (
                <div key={idx} className="rounded-lg bg-slate-50 p-2.5">
                  <dt className="text-xs font-medium text-slate-500">{attr.label}</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{attr.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2 text-xs text-slate-500">No attributes configured.</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-slate-900">Approved Comments ({comments.length})</h3>
          {comments.length > 0 ? (
            <ul className="mt-3 divide-y divide-slate-100">
              {comments.map((c) => (
                <li key={c._id} className="py-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{c.reviewerName}</span>
                    <span className="text-amber-600">{c.rating} / 5</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{c.comment}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">No approved comments on this post yet.</p>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Post?"
        description={`Delete "${post.title}" and all its comments?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
