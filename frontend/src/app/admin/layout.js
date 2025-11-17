'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { isAuthenticated, isAdmin } from '@/lib/auth';
import Link from 'next/link';

export default function AdminLayout({ children }) {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/');
    }
  }, []);

  return (
    <div>
      <div className="bg-gray-800 text-white mb-8">
        <div className="container mx-auto px-4 py-4">
          <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
          <nav className="flex gap-6">
            <Link href="/admin/products" className="hover:text-blue-300">
              Manage Products
            </Link>
            <Link href="/admin/orders" className="hover:text-blue-300">
              View Orders
            </Link>
          </nav>
        </div>
      </div>
      {children}
    </div>
  );
}
