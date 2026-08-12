import { HomePage } from '@/features/dashboard/components/HomePage';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Home | DFX Nikah',
  description: 'Your premium matrimonial home.',
};

export default function HomeRoute() {
  return <HomePage />;
}
