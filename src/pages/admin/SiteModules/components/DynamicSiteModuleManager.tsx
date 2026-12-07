import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { createSiteModuleService, type SiteModuleEndpoint } from '../../../../services/siteModuleService';
import { useToast } from '../../../../context/ToastContext';
import { DataTable, type Column } from '../../../../components/shared/DataTable';
import { ConfirmDialog } from '../../../../components/shared/ConfirmDialog';
import type { SiteModuleItem } from '../../../../types';

interface DynamicSiteModuleManagerProps {
  endpoint: SiteModuleEndpoint;
  moduleName: string;
  description: string;
}

export function DynamicSiteModuleManager({
  endpoint,
  moduleName,
  description,
}: DynamicSiteModuleManagerProps) {
  const { showToast } = useToast();
  const service = useMemo(() => createSiteModuleService<SiteModuleItem>(endpoint), [endpoint]);

  const [items, setItems] = useState<SiteModuleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<SiteModuleItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await service.getAll();
      setItems(response.data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Failed to load ${moduleName}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [service, moduleName, showToast]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      await service.create({ title: newTitle.trim() });
      setNewTitle('');
      showToast(`${moduleName} entry created`, 'success');
      void fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Failed to create ${moduleName} entry`, 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editingTitle.trim()) return;
    setSavingId(id);
    try {
      await service.update(id, { title: editingTitle.trim() });
      setEditingId(null);
      setEditingTitle('');
      showToast(`${moduleName} entry updated`, 'success');
      void fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Failed to update ${moduleName} entry`, 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await service.delete(deleteTarget._id);
      setDeleteTarget(null);
      showToast(`${moduleName} entry deleted`, 'success');
      void fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Failed to delete ${moduleName} entry`, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<SiteModuleItem>[] = [
    {
      key: 'title',
      header: 'Title',
      render: (item) =>
        editingId === item._id ? (
          <input
            type="text"
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            className="w-full max-w-md rounded-lg border border-indigo-400 px-2.5 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        ) : (
          <span className="font-medium text-slate-900">{item.title}</span>
        ),
    },
    {
      key: 'updatedAt',
      header: 'Last Updated',
      render: (item) => (
        <span className="text-xs text-slate-500">{new Date(item.updatedAt).toLocaleString()}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item) => (
        <div className="flex items-center justify-end gap-1.5 sm:justify-start">
          {editingId === item._id ? (
            <>
              <button
                type="button"
                disabled={savingId === item._id}
                onClick={() => handleSaveEdit(item._id)}
                title="Save"
                className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setEditingTitle('');
                }}
                title="Cancel"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditingId(item._id);
                  setEditingTitle(item.title);
                }}
                title="Edit"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                title="Delete"
                className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">{moduleName}</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          {description} — connected to <code>/api/v1/{endpoint}</code>
        </p>

        <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={`Add new ${moduleName.toLowerCase()} title...`}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'Adding...' : 'Add Entry'}
          </button>
        </form>
      </div>

      <DataTable
        caption={`${moduleName} entries`}
        columns={columns}
        data={items}
        rowKey={(item) => item._id}
        loading={loading}
        emptyMessage={`No ${moduleName.toLowerCase()} entries yet.`}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${moduleName} Entry?`}
        description={`Permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
