'use client';

import React, { useState } from 'react';
import { Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { DataTable, Column } from '@/components/admin/DataTable';
import { MemberDTO } from '@/domain/member/types';
import { MemberDetailsModal } from '@/components/admin/MemberDetailsModal';

export default function AdminMembersPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'male' | 'female' | 'premium' | 'verified' | 'pending' | 'blocked' | 'reported' | 'deleted' | 'archived'>('all');
  const [selectedMember, setSelectedMember] = useState<MemberDTO | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const tabs = [
    { id: 'all', label: 'All Members', count: 48290 },
    { id: 'male', label: 'Male Profiles', count: 28140 },
    { id: 'female', label: 'Female Profiles', count: 20150 },
    { id: 'premium', label: 'Premium Members', count: 1420 },
    { id: 'verified', label: 'Verified Members', count: 12400 },
    { id: 'pending', label: 'Pending Approval', count: 24 },
    { id: 'blocked', label: 'Blocked Members', count: 14 },
    { id: 'reported', label: 'Reported Members', count: 6 },
    { id: 'deleted', label: 'Deleted Members', count: 180 },
    { id: 'archived', label: 'Archived Members', count: 320 },
  ];

  const [members, setMembers] = useState<MemberDTO[]>([
    { id: '#1001', name: 'Zaid Rahman', gender: 'Male', age: 28, location: 'Mumbai, India', tier: 'GOLD', verificationLevel: 'Level 3 Govt ID', status: 'ACTIVE', createdAt: '2026-08-01', phone: '+91 98765 43210', occupation: 'Software Engineer', education: 'B.Tech CS' },
    { id: '#1002', name: 'Fatima Al-Hassan', gender: 'Female', age: 25, location: 'Hyderabad, India', tier: 'PLATINUM', verificationLevel: 'Level 3 Govt ID', status: 'ACTIVE', createdAt: '2026-08-02', phone: '+91 98765 43211', occupation: 'Architect', education: 'M.Arch' },
    { id: '#1003', name: 'Tariq Mahmood', gender: 'Male', age: 31, location: 'Bangalore, India', tier: 'FREE', verificationLevel: 'Level 2 Selfie', status: 'PENDING_APPROVAL', createdAt: '2026-08-03', phone: '+91 98765 43212', occupation: 'Product Manager', education: 'MBA' },
    { id: '#1004', name: 'Aisha Siddiqui', gender: 'Female', age: 24, location: 'Delhi, India', tier: 'GOLD', verificationLevel: 'Level 1 Contact', status: 'ACTIVE', createdAt: '2026-08-04', phone: '+91 98765 43213', occupation: 'Doctor (MBBS)', education: 'MBBS' },
  ]);

  const handleStatusChange = (id: string, newStatus: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: newStatus as MemberDTO['status'] } : m))
    );
  };

  const handleViewProfile = (member: MemberDTO) => {
    setSelectedMember(member);
    setIsModalOpen(true);
  };

  const filteredMembers = members.filter((m) => {
    if (activeTab === 'male') return m.gender === 'Male';
    if (activeTab === 'female') return m.gender === 'Female';
    if (activeTab === 'premium') return m.tier === 'GOLD' || m.tier === 'PLATINUM';
    if (activeTab === 'verified') return m.verificationLevel.includes('Level 3');
    if (activeTab === 'pending') return m.status === 'PENDING_APPROVAL';
    return true;
  });

  const columns: Column<MemberDTO>[] = [
    { header: 'Member ID', accessorKey: 'id', sortable: true },
    {
      header: 'Name',
      cell: (row) => <span className="font-semibold text-slate-900 dark:text-white font-sans">{row.name}</span>,
      sortable: true,
    },
    {
      header: 'Gender & Age',
      cell: (row) => <span className="text-slate-600 dark:text-slate-300">{row.gender}, {row.age} yrs</span>,
    },
    { header: 'Location', accessorKey: 'location' },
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
      cell: (row) => <span className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px]">✓ {row.verificationLevel}</span>,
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
            Matrimonial Profile Governance: Male, Female, Premium, Verified, Approvals & Moderation.
          </p>
        </div>
        <Link href="/admin/demo-data">
          <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
            <Sparkles className="h-3.5 w-3.5 mr-1" /> Demo Data Manager
          </Button>
        </Link>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Enterprise DataTable Component */}
      <DataTable
        data={filteredMembers}
        columns={columns}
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
