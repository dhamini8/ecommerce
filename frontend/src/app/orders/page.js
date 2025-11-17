'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ordersAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
      return;
    }
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersAPI.getAll();
      setOrders(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleViewOrder = (orderId) => {
    router.push(`/orders/${orderId}`);
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.25rem', color: '#1a1a1a' }}>Loading orders...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1a1a1a' }}>📦 My Orders</h1>
        <button onClick={fetchOrders} className="btn-primary">
          🔄 Refresh
        </button>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}

      {orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', border: '2px solid #d1d5db' }}>
          <p style={{ fontSize: '1.25rem', color: '#1a1a1a', marginBottom: '1rem' }}>No orders found</p>
          <button onClick={() => router.push('/products')} className="btn-primary">
            🛍️ Start Shopping
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {orders.map((order) => (
            <div key={order.id} className="card" style={{ border: '2px solid #d1d5db' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.25rem' }}>
                    Order #{order.orderNumber || order.id}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <span style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '0.375rem',
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  background: 
                    order.status === 'DELIVERED' ? '#d1fae5' :
                    order.status === 'PENDING' ? '#fef3c7' :
                    order.status === 'CANCELLED' ? '#fee2e2' :
                    '#dbeafe',
                  color:
                    order.status === 'DELIVERED' ? '#065f46' :
                    order.status === 'PENDING' ? '#92400e' :
                    order.status === 'CANCELLED' ? '#991b1b' :
                    '#1e40af'
                }}>
                  {order.status || 'PENDING'}
                </span>
              </div>

              <div style={{ marginBottom: '1rem', paddingTop: '1rem', borderTop: '1px solid #d1d5db' }}>
                <p style={{ color: '#1a1a1a', marginBottom: '0.25rem' }}>
                  <strong>📍 Shipping:</strong> {order.shippingAddress || 'N/A'}
                </p>
                <p style={{ color: '#1a1a1a' }}>
                  <strong>💳 Payment:</strong> {order.paymentMethod || 'N/A'} ({order.paymentStatus || 'PENDING'})
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '2px solid #d1d5db' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb' }}>
                  ${order.total ? order.total.toFixed(2) : '0.00'}
                </span>
                <button
                  onClick={() => handleViewOrder(order.id)}
                  className="btn-primary"
                >
                  View Details →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.375rem', fontSize: '0.875rem', border: '1px solid #d1d5db' }}>
        <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#1a1a1a' }}>API Endpoints:</p>
        <p style={{ color: '#6b7280' }}>GET /api/orders</p>
        <p style={{ color: '#6b7280' }}>GET /api/orders/:id</p>
      </div>
    </div>
  );
}
