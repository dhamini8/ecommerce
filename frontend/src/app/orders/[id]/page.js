'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ordersAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';

export default function OrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
      return;
    }
    if (params.id) {
      // Check if returning from Stripe with session_id
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get('session_id');
      
      if (sessionId) {
        verifyPaymentAndFetchOrder(sessionId);
      } else {
        fetchOrder();
      }
    }
  }, [params.id]);

  const verifyPaymentAndFetchOrder = async (sessionId) => {
    try {
      setLoading(true);
      console.log('Verifying payment with session:', sessionId);
      
      // Call verify endpoint
      await fetch(`http://localhost:8080/api/checkout/verify/${sessionId}`);
      
      // Wait a moment for order to update
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Fetch updated order
      const data = await ordersAPI.getById(params.id);
      setOrder(data);
      
      // Remove session_id from URL
      window.history.replaceState({}, '', `/orders/${params.id}`);
    } catch (err) {
      console.error('Payment verification error:', err);
      setError(err.message || 'Failed to verify payment');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const data = await ordersAPI.getById(params.id);
      setOrder(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.25rem', color: '#1a1a1a' }}>Loading order details...</div>;
  }

  if (error || !order) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <div className="alert-error" style={{ marginBottom: '1.5rem' }}>
          {error || 'Order not found'}
        </div>
        <button onClick={() => router.push('/orders')} className="btn-primary">
          ← Back to Orders
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => router.push('/orders')}
        style={{
          marginBottom: '1.5rem',
          color: '#2563eb',
          fontSize: '1rem',
          fontWeight: '600',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textDecoration: 'underline'
        }}
      >
        ← Back to Orders
      </button>

      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1a1a1a', marginBottom: '2rem' }}>
        📦 Order Details
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ border: '2px solid #d1d5db' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '1rem' }}>📋 Order Information</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <p style={{ color: '#1a1a1a' }}><strong>Order #:</strong> {order.orderNumber || order.id}</p>
            <p style={{ color: '#1a1a1a' }}><strong>Date:</strong> {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'N/A'}</p>
            <p style={{ color: '#1a1a1a' }}>
              <strong>Status:</strong> 
              <span style={{
                marginLeft: '0.5rem',
                padding: '0.25rem 0.75rem',
                borderRadius: '0.375rem',
                fontWeight: '600',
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
            </p>
            <p style={{ color: '#1a1a1a' }}><strong>💳 Payment:</strong> {order.paymentMethod || 'N/A'}</p>
            <p style={{ color: '#1a1a1a' }}><strong>Status:</strong> {order.paymentStatus || 'N/A'}</p>
          </div>
        </div>

        <div className="card" style={{ border: '2px solid #d1d5db' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '1rem' }}>📍 Shipping Information</h2>
          <p style={{ color: '#1a1a1a', lineHeight: '1.6' }}>{order.shippingAddress || 'N/A'}</p>
        </div>
      </div>

      <div className="card" style={{ border: '2px solid #2563eb' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '1rem' }}>🛒 Order Items</h2>
        {order.items && order.items.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {order.items.map((item, index) => (
              <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid #d1d5db' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.25rem' }}>
                    {item.productName || `Product #${item.productId}`}
                  </h3>
                  <p style={{ color: '#6b7280' }}>Quantity: {item.quantity}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: '600', color: '#1a1a1a' }}>
                    ${item.price ? item.price.toFixed(2) : '0.00'} each
                  </p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#2563eb' }}>
                    ${item.subtotal ? item.subtotal.toFixed(2) : (item.price && item.quantity ? (item.price * item.quantity).toFixed(2) : '0.00')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#6b7280' }}>No items found</p>
        )}

        <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px solid #1a1a1a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1a1a1a' }}>Total Amount:</span>
            <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb' }}>
              ${order.total ? order.total.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.375rem', fontSize: '0.875rem', border: '1px solid #d1d5db' }}>
        <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#1a1a1a' }}>API Endpoint:</p>
        <p style={{ color: '#6b7280' }}>GET /api/orders/{params.id}</p>
      </div>
    </div>
  );
}
