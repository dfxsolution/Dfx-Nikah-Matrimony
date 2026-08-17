'use client';

import React, { useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, Column } from '@/components/admin/DataTable';
import { MemberDetailsModal } from '@/components/admin/MemberDetailsModal';
import { AdminMemberItem, MemberAccountStatus } from '@/features/admin/api/adminApi';
import { useAdminMembers, useAdminMemberDetail, useUpdateMemberStatus } from '@/features/admin/hooks/useAdminQueries';

/**
 * Tab set corrected to the real `users.account_status` CHECK constraint
 * (ACTIVE|SUSPENDED|DELETED|BANNED) — the old tabs (Pending Approval,
 * Reported, Archived) referenced statuses that never existed in the DB
 * (Stage 13A audit finding, matches the backend's own flagged mismatch in
 * `admin.types.ts`). Filtering happens client-side over one fetched page,
 * same as before — `GET /admin/members` doesn't support an "OR" filter
 * across gender/tier/verification, so tabs remain a client-side view over
 * real data rather than N separate server calls.
 */
type TabId = 'all' | 'male' | 'female' | 'premium' | 'verified' | 'suspended' | 'banned' | 'deleted';

const TABS: { id: TabId; label: string }[] = [
  { id: 'all', label: 'All Members' },
  { id: 'male', label: 'Male Profiles' },
  { id: 'female', label: 'Female Profiles' },
  { id: 'premium', label: 'Premium Members' },
  { id: 'verified', label: 'Verified Members' },
  { id: 'suspended', label: 'Suspended' },
  { id: 'banned', label: 'Banned' },
  { id: 'deleted', label: 'Deleted' },
];

export default function AdminMembersPage() {
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // One real page fetched (server-side page/pageSize IS supported — 100 is a
  // reasonable single-page size for the admin console; deeper pagination is
  // a follow-up if the member base grows past this).
  const { data, isLoading } = useAdminMembers({ page: 1, pageSize: 100 });
  const updateStatus = useUpdateMemberStatus();

  const members = useMemo(() => data?.data ?? [], [data]);

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      if (activeTab === 'male') return m.gender === 'male' || m.gender === 'Male';
      if (activeTab === 'female') return m.gender === 'female' || m.gender === 'Female';
      if (activeTab === 'premium') return m.tier === 'GOLD' || m.tier === 'PLATINUM';
      if (activeTab === 'verified') return m.isVerified;
      if (activeTab === 'suspended') return m.status === 'SUSPENDED';
      if (activeTab === 'banned') return m.status === 'BANNED';
      if (activeTab === 'deleted') return m.status === 'DELETED';
      return true;
    });
  }, [members, activeTab]);

  const tabCounts = useMemo(() => {
    return {
      all: members.length,
      male: members.filter((m) => m.gender === 'male' || m.gender === 'Male').length,
      female: members.filter((m) => m.gender === 'female' || m.gender === 'Female').length,
      premium: members.filter((m) => m.tier === 'GOLD' || m.tier === 'PLATINUM').length,
      verified: members.filter((m) => m.isVerified).length,
      suspended: members.filter((m) => m.status === 'SUSPENDED').length,
      banned: members.filter((m) => m.status === 'BANNED').length,
      deleted: members.filter((m) => m.status === 'DELETED').length,
    };
  }, [members]);

  // Real ADM.003 call — backend derives the acting admin from the JWT and writes audit_logs itself; never trust anything client-supplied beyond the target status.
  const handleStatusChange = (id: string, newStatus: MemberAccountStatus) => {
    updateStatus.mutate({ id, status: newStatus });
  };

  const handleViewProfile = (member: AdminMemberItem) => {
    setSelectedMemberId(member.id);
    setIsModalOpen(true);
  };

  // ADM.002 — real detail call for the currently-open member (fresher than the list row it was opened from).
  const { data: memberDetail } = useAdminMemberDetail(isModalOpen ? selectedMemberId : null);
  const selectedMember = memberDetail ?? members.find((m) => m.id === selectedMemberId) ?? null;

  const columns: Column<AdminMemberItem>[] = [
    { header: 'Member ID', accessorKey: 'id', sortable: true },
    {
      header: 'Name',
      cell: (row) => <span className="font-semibold text-slate-900 dark:text-white font-sans">{row.name}</span>,
      sortable: true,
    },
    {
      header: 'Gender & Age',
      cell: (row) => <span className="text-slate-600 dark:text-slate-300">{row.gender ?? '—'}{row.age ? `, ${row.age} yrs` : ''}</span>,
    },
    { header: 'Location', cell: (row) => <span>{row.location ?? '—'}</span> },
    {
      header: 'Tier',
      cell: (row) => (
        <span
          className={`text-[10px] px-2 py-0.5 rounded font-bold ${
            row.tier === 'PLATINUM'
              ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30'
              : row.tier === 'GOLD'
              ? 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-800 dark:text-yellow-300 border border-yellow-300 dark:border-yellow-500/30'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          {row.tier}
        </span>
      ),
    },
    {
      header: 'Verification',
      cell: (row) => (
        <span className={`font-mono text-[11px] ${row.isVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
          {row.isVerified ? '✓ ' : ''}{row.verificationLevel}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (row) => (
        <span
          className={`text-[10px] px-2 py-0.5 rounded border ${
            row.status === 'ACTIVE'
              ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
              : 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-1.5 justify-end" onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewProfile(row)}
            className="text-[11px] h-7 px-2 border-slate-200 dark:border-slate-800"
          >
            View Profile
          </Button>
          <Button
            size="sm"
            variant={row.status === 'ACTIVE' ? 'destructive' : 'default'}
            onClick={() => handleStatusChange(row.id, row.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE')}
            disabled={updateStatus.isPending}
            className={`text-[11px] h-7 px-2 ${row.status === 'ACTIVE' ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
          >
            {row.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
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
            <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Member Management Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Matrimonial Profile Governance: Male, Female, Premium, Verified & Account Status.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              {tabCounts[tab.id]}
            </span>
          </button>
        ))}
      </div>

      {/* Enterprise DataTable Component */}
      <DataTable
        data={filteredMembers}
        columns={columns}
        totalCount={data?.total}
        isLoading={isLoading}
        onRowClick={handleViewProfile}
        searchPlaceholder="Search members by name, ID, city..."
      />

      {/* Member Details Modal */}
      <MemberDetailsModal
        member={selectedMember}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
