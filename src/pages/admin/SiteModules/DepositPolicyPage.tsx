import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { createSiteModuleService } from '../../../services/siteModuleService';
import { useToast } from '../../../context/ToastContext';
import { Loading } from '../../../components/shared/Loading';

interface DepositPolicyRecord {
  _id: string;
  title: string;
  introduction?: string;
  depositInfo?: string;
  paymentInstructions?: string;
  sections?: Array<{ heading: string; content: string }>;
  notices?: string[];
  status?: 'draft' | 'published';
}

export function DepositPolicyPage() {
  const { showToast } = useToast();
  const service = useMemo(() => createSiteModuleService<DepositPolicyRecord>('deposit-policy'), []);

  const [recordId, setRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('Deposit Policy');
  const [introduction, setIntroduction] = useState('');
  const [depositInfo, setDepositInfo] = useState('');
  const [paymentInstructions, setPaymentInstructions] = useState('');
  const [sections, setSections] = useState<Array<{ heading: string; content: string }>>([]);
  const [noticesText, setNoticesText] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('published');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.getAll();
      const doc = res.data[0];
      if (doc) {
        setRecordId(doc._id);
        setTitle(doc.title || 'Deposit Policy');
        setIntroduction(doc.introduction || '');
        setDepositInfo(doc.depositInfo || '');
        setPaymentInstructions(doc.paymentInstructions || '');
        setSections(doc.sections || []);
        setNoticesText((doc.notices || []).join('\n'));
        setStatus(doc.status || 'published');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load Deposit Policy', 'error');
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
      introduction: introduction.trim(),
      depositInfo: depositInfo.trim(),
      paymentInstructions: paymentInstructions.trim(),
      sections: sections.filter((s) => s.heading.trim()).map((s, idx) => ({ ...s, order: idx })),
      notices: noticesText
        .split('\n')
        .map((n) => n.trim())
        .filter(Boolean),
      status,
    };

    try {
      if (recordId) {
        await service.update(recordId, payload);
      } else {
        const created = await service.create(payload);
        setRecordId(created.data._id);
      }
      showToast('Deposit Policy saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save Deposit Policy', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading label="Loading Deposit Policy..." />;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Deposit Policy Content</h2>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Page Title"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          value={introduction}
          onChange={(e) => setIntroduction(e.target.value)}
          placeholder="Introduction..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          value={depositInfo}
          onChange={(e) => setDepositInfo(e.target.value)}
          placeholder="Deposit requirements & percentages..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          value={paymentInstructions}
          onChange={(e) => setPaymentInstructions(e.target.value)}
          placeholder="Payment instructions..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          value={noticesText}
          onChange={(e) => setNoticesText(e.target.value)}
          placeholder="Important notices (one per line)..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Policy Sections</h3>
          <button
            type="button"
            onClick={() => setSections((prev) => [...prev, { heading: '', content: '' }])}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Add Section
          </button>
        </div>
        {sections.map((sec, idx) => (
          <div key={idx} className="space-y-2 rounded-xl border border-slate-200 p-3">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Section heading"
                value={sec.heading}
                onChange={(e) =>
                  setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, heading: e.target.value } : s)))
                }
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <textarea
              rows={3}
              placeholder="Section content..."
              value={sec.content}
              onChange={(e) =>
                setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, content: e.target.value } : s)))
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
          {saving ? 'Saving...' : 'Save Deposit Policy'}
        </button>
      </div>
    </form>
  );
}
