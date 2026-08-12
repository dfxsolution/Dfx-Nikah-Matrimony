import { DashboardLayout } from '@/components/shared/layouts/DashboardLayout';

export default function AppRouteLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
