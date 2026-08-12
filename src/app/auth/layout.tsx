import React from 'react';
import { AuthLayout } from '@/components/shared/layouts/AuthLayout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Authentication | DFX Nikah',
  description: 'Login or register to DFX Nikah Matrimony',
};

export default function AuthRouteLayout({ children }: { children: React.ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
