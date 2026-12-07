import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { createSiteModuleService } from '../../../services/siteModuleService';
import { useToast } from '../../../context/ToastContext';
import { Loading } from '../../../components/shared/Loading';
import { ImageUploader } from '../../../components/shared/ImageUploader';

interface AboutRecord {
  _id: string;
  title: string;
  heading?: string;
  subheading?: string;
  description?: string;
  mainImage?: { url?: string; filename?: string; alt?: string };
  attributes?: Array<{ label: string; value: string }>;
  interests?: string[];
  contentBlocks?: Array<{ heading: string; body: string; visible?: boolean }>;
  status?: 'draft' | 'published';
}

export function AboutPage() {
  const { showToast } = useToast();
  const service = useMemo(() => createSiteModuleService<AboutRecord>('about'), []);

  const [recordId, setRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('Introduction');
  const [heading, setHeading] = useState('About Me');
  const [subheading, setSubheading] = useState('A Personal Introduction');
  const [description, setDescription] = useState('');
  const [mainImageUrl, setMainImageUrl] = useState('');
  const [mainImageFilename, setMainImageFilename] = useState('');
  const [attributes, setAttributes] = useState<Array<{ label: string; value: string }>>([
    { label: 'Height', value: '' },
    { label: 'Eyes', value: '' },
    { label: 'Hair', value: '' },
  ]);
  const [interestsText, setInterestsText] = useState('');
  const [blocks, setBlocks] = useState<Array<{ heading: string; body: string; visible: boolean }>>([]);
  const [status, setStatus] = useState<'draft' | 'published'>('published');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.getAll();
      const doc = res.data[0];
      if (doc) {
        setRecordId(doc._id);
        setTitle(doc.title || 'Introduction');
        setHeading(doc.heading || '');
        setSubheading(doc.subheading || '');
        setDescription(doc.description || '');
        setMainImageUrl(doc.mainImage?.url || '');
        setMainImageFilename(doc.mainImage?.filename || '');
        if (doc.attributes && doc.attributes.length > 0) setAttributes(doc.attributes);
        setInterestsText((doc.interests || []).join(', '));
        setBlocks((doc.contentBlocks || []).map((b) => ({ heading: b.heading, body: b.body, visible: b.visible ?? true })));
        setStatus(doc.status || 'published');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load About page', 'error');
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
      title: title.trim() || 'Introduction',
      heading: heading.trim(),
      subheading: subheading.trim(),
      description: description.trim(),
      mainImage: { url: mainImageUrl, filename: mainImageFilename, alt: heading.trim() },
      attributes: attributes.filter((a) => a.label.trim() && a.value.trim()),
      interests: interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      contentBlocks: blocks.map((b, idx) => ({ ...b, order: idx })),
      status,
    };

    try {
      if (recordId) {
        await service.update(recordId, payload);
      } else {
        const created = await service.create(payload);
        setRecordId(created.data._id);
      }
      showToast('About page saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save About page', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading label="Loading About manager..." />;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">About / Introduction Page</h2>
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
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            placeholder="Main Heading"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={subheading}
            onChange={(e) => setSubheading(e.target.value)}
            placeholder="Subheading"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Long-form introduction..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
          <input
            type="text"
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
            placeholder="Interests (comma-separated: Fine Dining, Art, Travel...)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
        </div>

        <ImageUploader
          label="Main Portrait Image"
          value={{ url: mainImageUrl, filename: mainImageFilename }}
          onUploaded={(files) => {
            setMainImageUrl(files[0].url);
            setMainImageFilename(files[0].filename);
          }}
          onRemoved={() => {
            setMainImageUrl('');
            setMainImageFilename('');
          }}
        />
      </div>

      {/* Attributes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Profile Attributes</h3>
          <button
            type="button"
            onClick={() => setAttributes((prev) => [...prev, { label: '', value: '' }])}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Add Attribute
          </button>
        </div>
        {attributes.map((attr, idx) => (
          <div key={idx} className="grid grid-cols-7 gap-2">
            <input
              type="text"
              placeholder="Label"
              value={attr.label}
              onChange={(e) =>
                setAttributes((prev) => prev.map((a, i) => (i === idx ? { ...a, label: e.target.value } : a)))
              }
              className="col-span-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <input
              type="text"
              placeholder="Value"
              value={attr.value}
              onChange={(e) =>
                setAttributes((prev) => prev.map((a, i) => (i === idx ? { ...a, value: e.target.value } : a)))
              }
              className="col-span-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <button
              type="button"
              onClick={() => setAttributes((prev) => prev.filter((_, i) => i !== idx))}
              className="inline-flex items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Flexible content blocks */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Flexible Content Blocks</h3>
          <button
            type="button"
            onClick={() => setBlocks((prev) => [...prev, { heading: '', body: '', visible: true }])}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Add Block
          </button>
        </div>
        {blocks.map((block, idx) => (
          <div key={idx} className="space-y-2 rounded-xl border border-slate-200 p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Block heading"
                value={block.heading}
                onChange={(e) =>
                  setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, heading: e.target.value } : b)))
                }
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setBlocks((prev) => prev.filter((_, i) => i !== idx))}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <textarea
              rows={3}
              placeholder="Block body..."
              value={block.body}
              onChange={(e) =>
                setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, body: e.target.value } : b)))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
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
          {saving ? 'Saving...' : 'Save About Page'}
        </button>
      </div>
    </form>
  );
}
