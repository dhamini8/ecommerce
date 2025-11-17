'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { cartAPI, checkoutAPI, ordersAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    shippingAddress: '',
    city: '',
    postalCode: '',
    country: '',
    paymentMethod: 'CREDIT_CARD',
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
      return;
    }
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const data = await cartAPI.getCart();
      setCart(data);
      if (!data?.items || data.items.length === 0) {
        router.push('/cart');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch cart');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setError('');

    try {
      // Step 1: Create order
      const orderData = {
        shippingAddress: `${formData.shippingAddress}, ${formData.city}, ${formData.postalCode}, ${formData.country}`,
        paymentMethod: 'STRIPE',
        paymentStatus: 'PENDING',
      };
      
      const order = await ordersAPI.create(orderData);
      console.log('Order created:', order);

      // Step 2: Create Stripe checkout session
      const sessionData = await checkoutAPI.createSession(order.id);
      console.log('Stripe session created:', sessionData);

      // Step 3: Redirect to Stripe checkout
      if (sessionData.sessionUrl) {
        window.location.href = sessionData.sessionUrl;
      } else {
        throw new Error('Failed to get checkout URL');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.message || 'Failed to process checkout');
      setProcessing(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.25rem', color: '#1a1a1a' }}>Loading...</div>;
  }

  const cartItems = cart?.items || [];
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1; // 10% tax
  const shipping = 10.00;
  const total = subtotal + tax + shipping;

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1a1a1a', marginBottom: '2rem' }}>🛍️ Checkout</h1>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '1rem' }}>📦 Shipping Information</h2>
          
          <form onSubmit={handleSubmit} className="card">
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                Street Address *
              </label>
              <input
                type="text"
                value={formData.shippingAddress}
                onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  color: '#1a1a1a'
                }}
                required
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                City *
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  color: '#1a1a1a'
                }}
                required
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                Postal Code *
              </label>
              <input
                type="text"
                value={formData.postalCode}
                onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  color: '#1a1a1a'
                }}
                required
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                Country *
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  color: '#1a1a1a'
                }}
                required
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                Payment Method
              </label>
              <div style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid #2563eb',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                color: '#1a1a1a',
                background: '#eff6ff',
                fontWeight: '600'
              }}>
                💳 Stripe Checkout (Credit/Debit Card)
              </div>
              <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                You will be redirected to Stripe's secure payment page
              </p>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="btn-success"
              style={{ width: '100%', fontSize: '1.125rem', opacity: processing ? 0.5 : 1 }}
            >
              {processing ? '⏳ Redirecting to Stripe...' : '💳 Proceed to Payment'}
            </button>
          </form>
        </div>

        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '1rem' }}>📋 Order Summary</h2>
          
          <div className="card" style={{ border: '2px solid #2563eb' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              {cartItems.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #d1d5db' }}>
                  <span style={{ color: '#1a1a1a' }}>{item.productName || `Product #${item.productId}`} × {item.quantity}</span>
                  <span style={{ fontWeight: '600', color: '#1a1a1a' }}>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <div style={{ borderTop: '2px solid #d1d5db', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: '#1a1a1a' }}>Subtotal:</span>
                <span style={{ fontWeight: '600', color: '#1a1a1a' }}>${subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: '#1a1a1a' }}>Tax (10%):</span>
                <span style={{ fontWeight: '600', color: '#1a1a1a' }}>${tax.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{ color: '#1a1a1a' }}>Shipping:</span>
                <span style={{ fontWeight: '600', color: '#1a1a1a' }}>${shipping.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #1a1a1a', paddingTop: '1rem' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1a1a1a' }}>Total:</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb' }}>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.375rem', fontSize: '0.875rem', border: '1px solid #d1d5db' }}>
        <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#1a1a1a' }}>API Endpoint:</p>
        <p style={{ color: '#6b7280' }}>POST /api/orders</p>
      </div>
    </div>
  );
}
