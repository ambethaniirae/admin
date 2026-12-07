import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { postService } from '../../../services/postService';
import { useToast } from '../../../context/ToastContext';
import { PostForm } from './components/PostForm';
import type { Post } from '../../../types';

export function CreatePostPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload: Partial<Post>) => {
    setSubmitting(true);
    try {
      const response = await postService.create(payload);
      showToast('Post created successfully', 'success');
      navigate(`/admin/posts/${response.data._id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create post', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        to="/admin/posts"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Posts
      </Link>

      <PostForm submitLabel="Create Post" submitting={submitting} onSubmit={handleSubmit} />
    </div>
  );
}
