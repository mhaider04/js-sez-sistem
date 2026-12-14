import type { Metadata } from 'next';
import Dashboard from '@/components/Dashboard';

export const metadata: Metadata = { title: 'Paparan BPENJ · Peta pemain industri tempatan JS-SEZ' };
export default function Page() { return <Dashboard />; }
