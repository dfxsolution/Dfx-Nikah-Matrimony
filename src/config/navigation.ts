import { 
  Home, 
  Heart, 
  MessageCircle, 
  Sliders, 
  Settings, 
  Crown, 
  HelpCircle,
  Calendar,
  LayoutDashboard,
  Users,
  CheckSquare,
  CheckCircle,
  CreditCard,
  FileText,
  Send,
  BarChart3,
  LifeBuoy,
  Sparkles,
  Cog,
  Palette,
  BookOpen,
  Brain,
  SlidersHorizontal,
  Lock,
  Activity,
  ShieldAlert,
  Database,
  ShieldCheck
} from 'lucide-react';
import React from 'react';

export type NavItem = {
  title: string;
  href: string;
  icon: React.ElementType;
  roles?: ('USER' | 'ADMIN' | 'SUPER_ADMIN' | 'MODERATOR')[];
  requirePremium?: boolean;
};

export const mainNavigation: NavItem[] = [
  {
    title: 'Home',
    href: '/home',
    icon: Home,
  },
  {
    title: 'Matches',
    href: '/matches',
    icon: Heart,
  },
  {
    title: 'Messages',
    href: '/messages',
    icon: MessageCircle,
  },
  {
    title: 'Preferences',
    href: '/preferences',
    icon: Sliders,
  },
  {
    title: 'Events',
    href: '/events',
    icon: Calendar,
  },
];

export const secondaryNavigation: NavItem[] = [
  {
    title: 'Premium',
    href: '/premium',
    icon: Crown,
  },
  {
    title: 'Success Stories',
    href: '/success-stories',
    icon: Heart,
  },
  {
    title: 'Islamic Guidance',
    href: '/guidance',
    icon: BookOpen,
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
  },
  {
    title: 'Help Center',
    href: '/help',
    icon: HelpCircle,
  },
];

// Admin Portal Navigation (Business Operations)
export const adminNavigation: NavItem[] = [
  { title: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { title: 'Member Management', href: '/admin/members', icon: Users },
  { title: 'Profile Approvals', href: '/admin/profile-approvals', icon: CheckSquare },
  { title: 'Identity Verification', href: '/admin/verification', icon: CheckCircle },
  { title: 'Match Management', href: '/admin/matches', icon: Heart },
  { title: 'Subscriptions', href: '/admin/subscriptions', icon: Crown },
  { title: 'Payments & Revenue', href: '/admin/payments', icon: CreditCard },
  { title: 'CMS Content Engine', href: '/admin/cms', icon: FileText },
  { title: 'Marketing & Campaigns', href: '/admin/marketing', icon: Send },
  { title: 'Business Reports', href: '/admin/reports', icon: BarChart3 },
  { title: 'Customer Support CRM', href: '/admin/support', icon: LifeBuoy },
  { title: 'Demo Data Manager', href: '/admin/demo-data', icon: Sparkles },
  { title: 'General Settings', href: '/admin/settings', icon: Cog },
];

// Super Admin Portal Navigation (Platform Configuration & Infrastructure)
export const superAdminNavigation: NavItem[] = [
  { title: 'Platform Dashboard', href: '/super-admin/dashboard', icon: LayoutDashboard },
  { title: 'Admin Management', href: '/super-admin/admins', icon: Users },
  { title: 'Permissions', href: '/super-admin/permissions', icon: ShieldCheck },
  { title: 'White Label Studio', href: '/super-admin/white-label', icon: Palette },
  { title: 'Islamic Configuration', href: '/super-admin/islamic-config', icon: BookOpen },
  { title: 'AI Match Config', href: '/super-admin/ai-config', icon: Brain },
  { title: 'Feature Flags', href: '/super-admin/feature-flags', icon: SlidersHorizontal },
  { title: 'Global Settings', href: '/super-admin/settings', icon: Cog },
  { title: 'Payment Gateways', href: '/super-admin/payments', icon: CreditCard },
  { title: 'Security Policies', href: '/super-admin/security', icon: Lock },
  { title: 'Platform Monitoring', href: '/super-admin/monitoring', icon: Activity },
  { title: 'Audit Trail', href: '/super-admin/audit-logs', icon: ShieldAlert },
  { title: 'System Backups', href: '/super-admin/backups', icon: Database },
];
