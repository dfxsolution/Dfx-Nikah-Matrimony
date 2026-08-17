'use client';

import React, { useState } from 'react';
import { Users, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { DataTable, Column } from '@/components/admin/DataTable';
import { ApiRequestError } from '@/lib/api/httpClient';
import {
  AdminItem,
  AdminRole,
} from '@/features/super-admin/api/superAdminApi';
import {
  useSuperAdminAdmins,
  useCreateAdmin,
  useUpdateAdmin,
  useDeactivateAdmin,
} from '@/features/super-admin/hooks/useSuperAdminQueries';

/**
 * Real SUP.002 admin CRUD (Stage 13B) — this page did not exist before;
 * built new since no prior Admin Management UI existed anywhere in the
 * frontend to "preserve". No granular permission editing here (SUP.003 is
 * read-only — see /super-admin/permissions); role is a closed enum picker,
 * matching the backend's own fixed 11-value CHECK constraint.
 */
const ADMIN_ROLES: AdminRole[] = [
  'SUPER_ADMIN',
  'PLATFORM_ADMIN',
  'OPERATIONS_ADMIN',
  'VERIFICATION_TEAM',
  'TRUST_SAFETY_MODERATOR',
  'CUSTOMER_SUPPORT',
  'FINANCE_ADMIN',
  'MARKETING_ADMIN',
  'CMS_MANAGER',
  'ANALYTICS_ADMIN',
  'READ_ONLY_ADMIN',
];

export default function SuperAdminAdminsPage() {
  const { data, isLoading } = useSuperAdminAdmins({ page: 1, pageSize: 100 });
  const createAdmin = useCreateAdmin();
  const updateAdmin = useUpdateAdmin();
  const deactivateAdmin = useDeactivateAdmin();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('READ_ONLY_ADMIN');
  const [newTitle, setNewTitle] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [editingAdmin, setEditingAdmin] = useState<AdminItem | null>(null);
  const [editRole, setEditRole] = useState<AdminRole>('READ_ONLY_ADMIN');
  const [editError, setEditError] = useState<string | null>(null);

  const admins = data?.data ?? [];

  const handleCreate = async () => {
    setFormError(null);
    try {
      await createAdmin.mutateAsync({ userId: newUserId, adminRole: newRole, adminTitle: newTitle || undefined });
      setIsCreateOpen(false);
      setNewUserId('');
      setNewTitle('');
      setNewRole('READ_ONLY_ADMIN');
    } catch (err) {
      // Real backend errors surfaced as-is: 404 unknown userId, 409 already an admin, 400 validation.
      setFormError(err instanceof ApiRequestError ? err.message : 'Failed to create admin.');
    }
  };

  const openEdit = (admin: AdminItem) => {
    setEditingAdmin(admin);
    setEditRole(admin.adminRole);
    setEditError(null);
  };

  const handleUpdateRole = async () => {
    if (!editingAdmin) return;
    setEditError(null);
    try {
      await updateAdmin.mutateAsync({ id: editingAdmin.id, input: { adminRole: editRole } });
      setEditingAdmin(null);
    } catch (err) {
      // 409 here means: would remove the last active SUPER_ADMIN — real backend protection, not fabricated.
      setEditError(err instanceof ApiRequestError ? err.message : 'Failed to update admin.');
    }
  };

  const handleToggleActive = async (admin: AdminItem) => {
    if (admin.isActive) {
      try {
        await deactivateAdmin.mutateAsync(admin.id);
      } catch {
        // Swallowed here; DataTable row stays as-is on failure (e.g. last-active-SUPER_ADMIN protection) — real backend state is unchanged either way.
      }
    } else {
      await updateAdmin.mutateAsync({ id: admin.id, input: { isActive: true } });
    }
  };

  const columns: Column<AdminItem>[] = [
    { header: 'Name', cell: (row) => <span className="font-semibold text-slate-900 dark:text-white">{row.name}</span> },
    { header: 'Email', accessorKey: 'email' },
    {
      header: 'Role',
      cell: (row) => (
        <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 font-mono">
          {row.adminRole}
        </span>
      ),
    },
    { header: 'Title', cell: (row) => <span>{row.adminTitle ?? '—'}</span> },
    {
      header: 'Status',
      cell: (row) => (
        <span className={`text-[10px] px-2 py-0.5 rounded border ${row.isActive ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
          {row.isActive ? 'ACTIVE' : 'DEACTIVATED'}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-1.5 justify-end" onClick={(e) => e.stopPropagation()}>
          <Button size="sm" variant="outline" onClick={() => openEdit(row)} className="text-[11px] h-7 px-2 border-slate-200 dark:border-slate-800">
            Edit Role
          </Button>
          <Button
            size="sm"
            variant={row.isActive ? 'destructive' : 'default'}
            onClick={() => handleToggleActive(row)}
            className={`text-[11px] h-7 px-2 ${row.isActive ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
          >
            {row.isActive ? 'Deactivate' : 'Reactivate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Admin Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Promote existing registered members to admin roles. No invite-email system exists — the member must already be registered.
          </p>
        </div>
        <Button size="sm" onClick={() => setIsCreateOpen(true)} className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
          <Plus className="h-3.5 w-3.5 mr-1" /> Promote Member to Admin
        </Button>
      </div>

      <DataTable data={admins} columns={columns} isLoading={isLoading} totalCount={data?.total} searchPlaceholder="Search admins by name or email..." />

      {/* Create Admin Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Promote Member to Admin</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Member User ID (UUID)</label>
              <Input value={newUserId} onChange={(e) => setNewUserId(e.target.value)} placeholder="Existing registered member's user ID" />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Admin Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as AdminRole)}
                className="w-full h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 text-xs"
              >
                {ADMIN_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Title (optional)</label>
              <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Head of Trust & Safety" />
            </div>
            {formError && <p className="text-rose-600 text-[11px] font-semibold">{formError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} className="text-xs">Cancel</Button>
            <Button onClick={handleCreate} disabled={!newUserId || createAdmin.isPending} className="text-xs bg-purple-600 hover:bg-purple-500 text-white">
              {createAdmin.isPending && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />} Create Admin
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog open={!!editingAdmin} onOpenChange={(open) => !open && setEditingAdmin(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Admin Role — {editingAdmin?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Admin Role</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as AdminRole)}
                className="w-full h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 text-xs"
              >
                {ADMIN_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            {editError && <p className="text-rose-600 text-[11px] font-semibold">{editError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingAdmin(null)} className="text-xs">Cancel</Button>
            <Button onClick={handleUpdateRole} disabled={updateAdmin.isPending} className="text-xs bg-purple-600 hover:bg-purple-500 text-white">
              {updateAdmin.isPending && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />} Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
