import { useEffect, useState, type FormEvent } from 'react';
import { Sparkles, Check, Trash2, AlertTriangle, Star } from 'lucide-react';
import { postService } from '../../../services/postService';
import { commentService } from '../../../services/commentService';
import { useToast } from '../../../context/ToastContext';
import type { CommentItem, GeneratedCommentsSummary, Post } from '../../../types';

export function CommentGeneratorPage() {
  const { showToast } = useToast();

  const [posts, setPosts] = useState<Post[]>([]);
  const [postId, setPostId] = useState('');
  const [limit, setLimit] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [summary, setSummary] = useState<GeneratedCommentsSummary | null>(null);
  const [generatedItems, setGeneratedItems] = useState<CommentItem[]>([]);

  useEffect(() => {
    void postService
      .getAll({ limit: 100 })
      .then((res) => {
        setPosts(res.data);
        if (res.data.length > 0) {
          setPostId(res.data[0]._id);
        }
      })
      .catch(() => showToast('Failed to load posts list', 'error'));
  }, [showToast]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!postId) {
      showToast('Please select a post first', 'error');
      return;
    }

    setGenerating(true);
    try {
      const response = await commentService.generate({ postId, limit });
      setSummary(response.data);
      setGeneratedItems(response.data.comments);
      showToast(`Generated ${response.data.generated} demo comments (unpublished)`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to generate comments', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleApproveItem = async (id: string) => {
    try {
      await commentService.approve(id);
      setGeneratedItems((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isApproved: true } : item))
      );
      showToast('Demo comment approved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to approve comment', 'error');
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await commentService.delete(id);
      setGeneratedItems((prev) => prev.filter((item) => item._id !== id));
      showToast('Generated comment deleted', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete comment', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Demo &amp; Preview Content Only</p>
            <p className="mt-0.5 text-xs text-amber-800">
              Generated comments are flagged with <code>isGenerated: true</code> and remain unpublished (
              <code>isApproved: false</code>) until explicitly reviewed and approved by an administrator.
            </p>
          </div>
        </div>
      </div>

      {/* Generator form */}
      <form onSubmit={handleGenerate} className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Generate Sample Comments</h2>
        <p className="mt-1 text-xs text-slate-500">
          Select a target post and specify how many sample comments to generate (1–50).
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="gen-post" className="mb-1 block text-xs font-medium text-slate-700">
              Select Post
            </label>
            <select
              id="gen-post"
              required
              value={postId}
              onChange={(e) => setPostId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="">-- Choose a post --</option>
              {posts.map((post) => (
                <option key={post._id} value={post._id}>
                  {post.title} ({post.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="gen-limit" className="mb-1 block text-xs font-medium text-slate-700">
              Number of Comments
            </label>
            <input
              id="gen-limit"
              type="number"
              min={1}
              max={50}
              required
              value={limit}
              onChange={(e) => setLimit(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={generating || !postId}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {generating ? 'Generating...' : 'Generate Sample Comments'}
          </button>
        </div>
      </form>

      {/* Summary + Preview */}
      {summary && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Target Post</p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900">{summary.postTitle}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Requested</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{summary.requested}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Generated</p>
              <p className="mt-1 text-xl font-bold text-indigo-600">{summary.generated}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Duplicates Skipped</p>
              <p className="mt-1 text-xl font-bold text-slate-700">{summary.skippedDuplicates}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-semibold text-slate-900">
              Generated Preview ({generatedItems.length})
            </h3>
            {generatedItems.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No preview items remaining.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {generatedItems.map((item) => (
                  <li key={item._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{item.reviewerName}</span>
                        <span className="inline-flex items-center gap-0.5 rounded bg-purple-100 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
                          <Sparkles className="h-3 w-3" />
                          AI / Demo Generated
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            item.isApproved
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {item.isApproved ? 'Approved' : 'Unpublished'}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {item.rating}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{item.comment}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {!item.isApproved && (
                        <button
                          type="button"
                          onClick={() => handleApproveItem(item._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item._id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
