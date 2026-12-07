import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { createSiteModuleService } from '../../../services/siteModuleService';
import { useToast } from '../../../context/ToastContext';
import { Loading } from '../../../components/shared/Loading';
import { ImageUploader } from '../../../components/shared/ImageUploader';

interface PrivateDelightsRecord {
  _id: string;
  title: string;
  displayName?: string;
  profileUrl?: string;
  featuredImage?: { url?: string; filename?: string; alt?: string };
  description?: string;
  location?: string;
  ctaLabel?: string;
  details?: Array<{ label: string; value: string }>;
  status?: 'draft' | 'published';
}

export function PrivateDelightsProfilePage() {
  const { showToast } = useToast();
  const service = useMemo(() => createSiteModuleService<PrivateDelightsRecord>('private-delights-profile'), []);

  const [recordId, setRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('Private Delights Profile');
  const [displayName, setDisplayName] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [location, setLocation] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Visit Private Delights Profile');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFilename, setImageFilename] = useState('');
  const [details, setDetails] = useState<Array<{ label: string; value: string }>>([]);
  const [status, setStatus] = useState<'draft' | 'published'>('published');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.getAll();
      const doc = res.data[0];
      if (doc) {
        setRecordId(doc._id);
        setTitle(doc.title || 'Private Delights Profile');
        setDisplayName(doc.displayName || '');
        setProfileUrl(doc.profileUrl || '');
        setLocation(doc.location || '');
        setCtaLabel(doc.ctaLabel || 'Visit Private Delights Profile');
        setDescription(doc.description || '');
        setImageUrl(doc.featuredImage?.url || '');
        setImageFilename(doc.featuredImage?.filename || '');
        setDetails(doc.details || []);
        setStatus(doc.status || 'published');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load profile settings', 'error');
    } finally {
      setLoading(false);
    }
  }, [service, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: title.trim(),
      displayName: displayName.trim(),
      profileUrl: profileUrl.trim(),
      location: location.trim(),
      ctaLabel: ctaLabel.trim(),
      description: description.trim(),
      featuredImage: { url: imageUrl, filename: imageFilename, alt: displayName || title },
      details: details.filter((d) => d.label.trim() && d.value.trim()),
      status,
    };

    try {
      if (recordId) {
        await service.update(recordId, payload);
      } else {
        const created = await service.create(payload);
        setRecordId(created.data._id);
      }
      showToast('Private Delights profile saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading label="Loading Private Delights profile..." />;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Private Delights Profile</h2>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Page Title"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Display Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="url"
            value={profileUrl}
            onChange={(e) => setProfileUrl(e.target.value)}
            placeholder="External Profile URL (https://...)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
            placeholder="External Button Label"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Profile description..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
        </div>

        <ImageUploader
          label="Featured Profile Image"
          value={{ url: imageUrl, filename: imageFilename }}
          onUploaded={(files) => {
            setImageUrl(files[0].url);
            setImageFilename(files[0].filename);
          }}
          onRemoved={() => {
            setImageUrl('');
            setImageFilename('');
          }}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Additional Profile Details</h3>
          <button
            type="button"
            onClick={() => setDetails((prev) => [...prev, { label: '', value: '' }])}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Add Detail
          </button>
        </div>
        {details.map((d, idx) => (
          <div key={idx} className="grid grid-cols-7 gap-2">
            <input
              type="text"
              placeholder="Label"
              value={d.label}
              onChange={(e) =>
                setDetails((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
              }
              className="col-span-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <input
              type="text"
              placeholder="Value"
              value={d.value}
              onChange={(e) =>
                setDetails((prev) => prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)))
              }
              className="col-span-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <button
              type="button"
              onClick={() => setDetails((prev) => prev.filter((_, i) => i !== idx))}
              className="inline-flex items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}
