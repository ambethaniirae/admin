import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { postService } from '../../../services/postService';
import { useToast } from '../../../context/ToastContext';
import { Loading } from '../../../components/shared/Loading';
import { PostForm } from './components/PostForm';
import type { Post } from '../../../types';

export function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const loadPost = async () => {
      setLoading(true);
      try {
        const response = await postService.getById(id);
        if (active) setPost(response.data.post);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load post', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadPost();
    return () => {
      active = false;
    };
  }, [id, showToast]);

  const handleSubmit = async (payload: Partial<Post>) => {
    if (!id) return;
    setSubmitting(true);
    try {
      await postService.update(id, payload);
      showToast('Post updated successfully', 'success');
      navigate(`/admin/posts/${id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update post', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading label="Loading post editor..." />;

  if (!post) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">Post not found.</p>
        <Link to="/admin/posts" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">
          Back to Posts
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        to={`/admin/posts/${post._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Post Details
      </Link>

      <PostForm initialData={post} submitLabel="Save Changes" submitting={submitting} onSubmit={handleSubmit} />
    </div>
  );
}
