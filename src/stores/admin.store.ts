import { create } from 'zustand';
import { AdminRole } from '@/lib/permissions/permissionEngine';

export interface AuditLogItem {
  id: string;
  adminId: string;
  adminRole: AdminRole;
  action: string;
  category: string;
  targetId?: string;
  previousValue?: string;
  newValue?: string;
  ipAddress: string;
  timestamp: string;
}

export interface SecurityPolicy {
  minPasswordLength: number;
  requireSpecialChar: boolean;
  requireNumber: boolean;
  sessionTimeoutMinutes: number;
  mfaRequired: boolean;
  maxFailedAttempts: number;
  lockoutDurationMinutes: number;
  rateLimitPerMinute: number;
  ipWhitelist: string[];
}

export interface SystemSettings {
  platformName: string;
  maintenanceMode: boolean;
  registrationOpen: boolean;
  defaultTier: string;
  minAgeLimit: number;
  maxAgeLimit: number;
  privacyDefault: 'PUBLIC' | 'PRIVATE' | 'MEMBERS_ONLY';
  smtpConfigured: boolean;
  smsConfigured: boolean;
  storageConfigured: boolean;
}

export interface WorkflowRule {
  id: string;
  name: string;
  key: string;
  value: number | string | boolean;
  category: 'MATCHING' | 'INTEREST' | 'MESSAGING' | 'VERIFICATION' | 'MODERATION';
  description: string;
}

interface AdminState {
  activeRole: AdminRole;
  auditLogs: AuditLogItem[];
  securityPolicy: SecurityPolicy;
  systemSettings: SystemSettings;
  workflowRules: WorkflowRule[];
  setActiveRole: (role: AdminRole) => void;
  addAuditLog: (log: Omit<AuditLogItem, 'id' | 'timestamp'>) => void;
  updateSecurityPolicy: (policy: Partial<SecurityPolicy>) => void;
  updateSystemSettings: (settings: Partial<SystemSettings>) => void;
  updateWorkflowRule: (key: string, value: number | string | boolean) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  activeRole: 'SUPER_ADMIN',
  auditLogs: [
    {
      id: 'log-1',
      adminId: 'admin-001',
      adminRole: 'SUPER_ADMIN',
      action: 'PLATFORM_INITIALIZED',
      category: 'SYSTEM',
      ipAddress: '127.0.0.1',
      timestamp: new Date().toISOString(),
    },
  ],
  securityPolicy: {
    minPasswordLength: 10,
    requireSpecialChar: true,
    requireNumber: true,
    sessionTimeoutMinutes: 30,
    mfaRequired: false,
    maxFailedAttempts: 5,
    lockoutDurationMinutes: 15,
    rateLimitPerMinute: 100,
    ipWhitelist: [],
  },
  systemSettings: {
    platformName: 'DFX Nikah',
    maintenanceMode: false,
    registrationOpen: true,
    defaultTier: 'FREE',
    minAgeLimit: 18,
    maxAgeLimit: 70,
    privacyDefault: 'MEMBERS_ONLY',
    smtpConfigured: true,
    smsConfigured: true,
    storageConfigured: true,
  },
  workflowRules: [
    {
      id: 'wf-1',
      name: 'Interest Expiry Duration',
      key: 'INTEREST_EXPIRY_DAYS',
      value: 14,
      category: 'INTEREST',
      description: 'Days before an unanswered interest request automatically expires.',
    },
    {
      id: 'wf-2',
      name: 'Daily Free Interest Limit',
      key: 'DAILY_FREE_INTEREST_LIMIT',
      value: 10,
      category: 'INTEREST',
      description: 'Maximum interests a Free user can send per 24 hours.',
    },
    {
      id: 'wf-3',
      name: 'Auto-Moderation Confidence Threshold',
      key: 'AUTO_MODERATION_CONFIDENCE',
      value: 0.85,
      category: 'MODERATION',
      description: 'Confidence score above which contact info sharing is automatically flagged.',
    },
  ],

  setActiveRole: (role) => set({ activeRole: role }),

  addAuditLog: (log) =>
    set((state) => ({
      auditLogs: [
        {
          ...log,
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
        ...state.auditLogs,
      ],
    })),

  updateSecurityPolicy: (policy) =>
    set((state) => ({
      securityPolicy: { ...state.securityPolicy, ...policy },
    })),

  updateSystemSettings: (settings) =>
    set((state) => ({
      systemSettings: { ...state.systemSettings, ...settings },
    })),

  updateWorkflowRule: (key, value) =>
    set((state) => ({
      workflowRules: state.workflowRules.map((rule) =>
        rule.key === key ? { ...rule, value } : rule
      ),
    })),
}));
