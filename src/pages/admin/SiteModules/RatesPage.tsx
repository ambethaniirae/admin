import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { createSiteModuleService } from '../../../services/siteModuleService';
import { useToast } from '../../../context/ToastContext';
import { DataTable, type Column } from '../../../components/shared/DataTable';
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog';

interface RateRecord {
  _id: string;
  title: string;
  duration?: string;
  price?: number;
  currency?: string;
  description?: string;
  additionalInfo?: string;
  order?: number;
  isVisible?: boolean;
  status?: 'draft' | 'published';
}

export function RatesPage() {
  const { showToast } = useToast();
  const service = useMemo(() => createSiteModuleService<RateRecord>('rates'), []);

  const [rates, setRates] = useState<RateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [description, setDescription] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [order, setOrder] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<RateRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.getAll();
      setRates(res.data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load rates', 'error');
    } finally {
      setLoading(false);
    }
  }, [service, showToast]);

  useEffect(() => {
    void fetchRates();
  }, [fetchRates]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await service.create({
        title: title.trim(),
        duration: duration.trim(),
        price: Number(price) || 0,
        currency: currency.trim() || 'USD',
        description: description.trim(),
        additionalInfo: additionalInfo.trim(),
        order: Number(order) || 0,
        isVisible: true,
        status: 'published',
      });
      setTitle('');
      setDuration('');
      setPrice('');
      setDescription('');
      setAdditionalInfo('');
      showToast('Rate added successfully', 'success');
      void fetchRates();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add rate', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleVisibility = async (item: RateRecord) => {
    try {
      await service.update(item._id, {
        status: item.status === 'published' ? 'draft' : 'published',
        isVisible: item.status !== 'published',
      });
      showToast('Rate visibility updated', 'success');
      void fetchRates();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update rate', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await service.delete(deleteTarget._id);
      setDeleteTarget(null);
      showToast('Rate deleted', 'success');
      void fetchRates();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete rate', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<RateRecord>[] = [
    {
      key: 'title',
      header: 'Rate',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.title}</p>
          {r.description && <p className="text-xs text-slate-500">{r.description}</p>}
        </div>
      ),
    },
    { key: 'duration', header: 'Duration', render: (r) => <span>{r.duration || '—'}</span> },
    {
      key: 'price',
      header: 'Price',
      render: (r) => (
        <span className="font-semibold text-slate-900">
          {r.currency || 'USD'} {Number(r.price || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
            r.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
          }`}
        >
          {r.status || 'published'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center justify-end gap-1.5 sm:justify-start">
          <button
            type="button"
            onClick={() => handleToggleVisibility(r)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            title="Toggle publish"
          >
            {r.status === 'published' ? <Eye className="h-4 w-4 text-emerald-600" /> : <EyeOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Add New Rate</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. Evening Dinner Date)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration (e.g. 2 Hours)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price (e.g. 1200)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="USD"
              className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              placeholder="Order"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
          <input
            type="text"
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            placeholder="Additional notes"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'Adding...' : 'Add Rate'}
          </button>
        </div>
      </form>

      <DataTable
        caption="Rates table"
        columns={columns}
        data={rates}
        rowKey={(r) => r._id}
        loading={loading}
        emptyMessage="No rates configured yet."
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Rate?"
        description={`Remove "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
