'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminSider() {
  const pathname = usePathname();
  
  const menuItems = [
    { href: '/admin/products', label: 'Manage Products', icon: '📦' },
    { href: '/admin/orders', label: 'View Orders', icon: '📋' },
  ];

  return (
    <aside className="w-64 bg-gray-800 text-white min-h-screen p-6">
      <h2 className="text-2xl font-bold mb-8">Admin Panel</h2>
      
      <nav className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              pathname === item.href
                ? 'bg-blue-600 text-white'
                : 'hover:bg-gray-700'
            }`}
          >
            <span className="text-2xl">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
