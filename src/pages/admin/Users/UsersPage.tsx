import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Eye, ShieldBan, ShieldCheck, Trash2 } from 'lucide-react';
import { userService, type CreateUserPayload } from '../../../services/userService';
import { useToast } from '../../../context/ToastContext';
import { DataTable, type Column } from '../../../components/shared/DataTable';
import { Pagination } from '../../../components/shared/Pagination';
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog';
import { UserFormModal } from './components/UserFormModal';
import type { PaginationMeta, User } from '../../../types';

export function UsersPage() {
  const { showToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [blockFilter, setBlockFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await userService.getAll({
        page,
        limit: 10,
        search: search.trim() || undefined,
        role: roleFilter || undefined,
        isBlock: blockFilter || undefined,
      });
      setUsers(response.data);
      if (response.meta) setMeta(response.meta);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to fetch users', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, blockFilter, showToast]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const handleCreate = async (payload: CreateUserPayload) => {
    setCreating(true);
    try {
      await userService.create(payload);
      showToast('User created successfully', 'success');
      setCreateOpen(false);
      void fetchUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create user', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleBlock = async (target: User) => {
    try {
      if (target.isBlock) {
        await userService.unblock(target._id);
        showToast(`${target.name} unblocked`, 'success');
      } else {
        await userService.block(target._id);
        showToast(`${target.name} blocked`, 'success');
      }
      void fetchUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update user status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await userService.delete(deleteTarget._id);
      showToast('User deleted successfully', 'success');
      setDeleteTarget(null);
      void fetchUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete user', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <div>
          <p className="font-medium text-slate-900">{u.name}</p>
          <p className="text-xs text-slate-500">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
            u.role === 'admin' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'
          }`}
        >
          {u.role}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
            u.isBlock ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          {u.isBlock ? 'Blocked' : 'Active'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (u) => <span className="text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u) => (
        <div className="flex items-center justify-end gap-1.5 sm:justify-start">
          <Link
            to={`/admin/users/${u._id}`}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => handleToggleBlock(u)}
            className={`rounded-lg border border-slate-200 p-1.5 ${
              u.isBlock
                ? 'text-emerald-600 hover:bg-emerald-50'
                : 'text-amber-600 hover:bg-amber-50'
            }`}
            title={u.isBlock ? 'Unblock user' : 'Block user'}
          >
            {u.isBlock ? <ShieldCheck className="h-4 w-4" /> : <ShieldBan className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(u)}
            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
            title="Delete user"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or email..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>

          <select
            aria-label="Filter by status"
            value={blockFilter}
            onChange={(e) => {
              setBlockFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="false">Active</option>
            <option value="true">Blocked</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add User
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <DataTable
          caption="Users directory"
          columns={columns}
          data={users}
          rowKey={(u) => u._id}
          loading={loading}
          emptyMessage="No users match your filters."
        />
        <Pagination meta={meta} onPageChange={setPage} />
      </div>

      <UserFormModal
        open={createOpen}
        loading={creating}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete User?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete User"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
