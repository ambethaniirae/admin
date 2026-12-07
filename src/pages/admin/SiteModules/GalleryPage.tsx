import { useCallback, useEffect, useMemo, useState } from 'react';
import { Star, Trash2, Eye, EyeOff } from 'lucide-react';
import { createSiteModuleService } from '../../../services/siteModuleService';
import { useToast } from '../../../context/ToastContext';
import { Loading } from '../../../components/shared/Loading';
import { ImageUploader } from '../../../components/shared/ImageUploader';
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog';

interface GalleryRecord {
  _id: string;
  title: string;
  album?: string;
  imageUrl?: string;
  filename?: string;
  caption?: string;
  isFeatured?: boolean;
  order?: number;
  status?: 'draft' | 'published';
}

export function GalleryPage() {
  const { showToast } = useToast();
  const service = useMemo(() => createSiteModuleService<GalleryRecord>('gallery'), []);

  const [items, setItems] = useState<GalleryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [albumName, setAlbumName] = useState('Editorial');
  const [deleteTarget, setDeleteTarget] = useState<GalleryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.getAll();
      setItems(res.data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load gallery', 'error');
    } finally {
      setLoading(false);
    }
  }, [service, showToast]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  const handleUploaded = async (files: Array<{ url: string; filename: string; originalName: string }>) => {
    try {
      await Promise.all(
        files.map((file, idx) =>
          service.create({
            title: file.originalName.replace(/\.[^.]+$/, ''),
            album: albumName.trim() || 'Editorial',
            imageUrl: file.url,
            filename: file.filename,
            caption: '',
            isFeatured: false,
            order: items.length + idx,
            status: 'published',
          })
        )
      );
      showToast('Gallery image(s) saved', 'success');
      void fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save gallery images', 'error');
    }
  };

  const handleUpdateField = async (id: string, patch: Partial<GalleryRecord>) => {
    try {
      await service.update(id, patch);
      setItems((prev) => prev.map((item) => (item._id === id ? { ...item, ...patch } : item)));
      showToast('Gallery item updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update image', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await service.delete(deleteTarget._id);
      setDeleteTarget(null);
      showToast('Gallery image deleted', 'success');
      void fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete image', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading label="Loading gallery..." />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Upload Gallery Photography</h2>
            <p className="text-xs text-slate-500">
              Upload multiple images directly to backend storage. Delete removes both DB record and file.
            </p>
          </div>
          <div className="w-full sm:w-56">
            <label className="mb-1 block text-xs font-medium text-slate-700">Target Album</label>
            <input
              type="text"
              value={albumName}
              onChange={(e) => setAlbumName(e.target.value)}
              placeholder="Editorial, Portraits, Travel..."
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>
        </div>

        <ImageUploader label="Select one or multiple images" multiple onUploaded={handleUploaded} />
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No gallery images uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.caption || item.title} className="h-56 w-full object-cover" />
              ) : (
                <div className="flex h-56 items-center justify-center bg-slate-100 text-xs text-slate-400">
                  No Image URL
                </div>
              )}

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {item.album || 'Editorial'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleUpdateField(item._id, { isFeatured: !item.isFeatured })}
                      title="Toggle featured"
                      className={`rounded-lg border p-1.5 ${
                        item.isFeatured
                          ? 'border-amber-200 bg-amber-50 text-amber-600'
                          : 'border-slate-200 text-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${item.isFeatured ? 'fill-amber-400' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateField(item._id, {
                          status: item.status === 'published' ? 'draft' : 'published',
                        })
                      }
                      title={item.status === 'published' ? 'Unpublish' : 'Publish'}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    >
                      {item.status === 'published' ? <Eye className="h-4 w-4 text-emerald-600" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete"
                      className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  defaultValue={item.caption || ''}
                  placeholder="Caption..."
                  onBlur={(e) => {
                    if (e.target.value !== (item.caption || '')) {
                      void handleUpdateField(item._id, { caption: e.target.value });
                    }
                  }}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Gallery Image?"
        description="This removes the image from both MongoDB and server storage."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
