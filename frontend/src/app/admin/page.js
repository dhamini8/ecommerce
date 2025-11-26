'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated, isAdmin } from '@/lib/auth';
import ProductManager from '@/components/admin/ProductManager';

export default function AdminDashboard() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated() || !isAdmin()) {
            router.push('/');
            return;
        }
        setLoading(false);
    }, []);

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.25rem', color: '#1a1a1a' }}>Loading...</div>;
    }

    return (
        <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem', color: '#1a1a1a' }}>
                ⚙️ Admin Dashboard
            </h1>

            <div className="mb-8">
                <p className="text-lg text-gray-700 mb-4">
                    Welcome to the admin dashboard. Here you can manage your products and view orders.
                </p>
            </div>

            <ProductManager />
        </div>
    );
}
