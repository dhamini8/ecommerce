'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { cartAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
      setError('');
      const data = await cartAPI.getCart();
      console.log('Cart data received:', data);
      setCart(data);
    } catch (err) {
      console.error('Cart fetch error:', err);
      setError(err.message || 'Failed to fetch cart');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    try {
      await cartAPI.updateItem(itemId, quantity);
      setSuccess('Cart updated!');
      fetchCart();
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError(err.message || 'Failed to update cart');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await cartAPI.removeItem(itemId);
      setSuccess('Item removed!');
      fetchCart();
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError(err.message || 'Failed to remove item');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleClearCart = async () => {
    if (!confirm('Are you sure you want to clear your cart?')) return;
    try {
      await cartAPI.clear();
      setSuccess('Cart cleared!');
      fetchCart();
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError(err.message || 'Failed to clear cart');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleCheckout = () => {
    router.push('/checkout');
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.25rem', color: '#1a1a1a' }}>Loading cart...</div>;
  }

  const cartItems = cart?.items || [];
  const totalAmount = cart?.total || cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1a1a1a' }}>🛒 Shopping Cart</h1>
        {cartItems.length > 0 && (
          <button onClick={handleClearCart} className="btn-danger">
            🗑️ Clear Cart
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}
      
      {/* Debug info - remove after testing */}
      {cart && (
        <div style={{ marginBottom: '1rem', padding: '0.5rem', background: '#f0f0f0', fontSize: '0.75rem', borderRadius: '0.25rem' }}>
          Cart ID: {cart.cartId}, Items: {cart.items?.length || 0}, Total: ${cart.total || 0}
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', border: '2px solid #d1d5db' }}>
          <p style={{ fontSize: '1.25rem', color: '#1a1a1a', marginBottom: '1rem' }}>Your cart is empty</p>
          <button onClick={() => router.push('/products')} className="btn-primary">
            Browse Products
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            {cartItems.map((item) => (
              <div key={item.id} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', border: '2px solid #d1d5db' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.25rem' }}>
                    {item.productName}
                  </h3>
                  <p style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#2563eb' }}>
                    ${item.price}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <button
                    onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    style={{
                      width: '2.5rem',
                      height: '2.5rem',
                      background: '#2563eb',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.375rem',
                      fontSize: '1.25rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      opacity: item.quantity <= 1 ? 0.5 : 1
                    }}
                  >
                    −
                  </button>
                  <span style={{ fontSize: '1.25rem', fontWeight: '600', minWidth: '3rem', textAlign: 'center', color: '#1a1a1a' }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                    style={{
                      width: '2.5rem',
                      height: '2.5rem',
                      background: '#2563eb',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.375rem',
                      fontSize: '1.25rem',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    +
                  </button>
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="btn-danger"
                    style={{ marginLeft: '1rem' }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="card" style={{ border: '2px solid #2563eb', background: '#eff6ff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1a1a1a' }}>Total</h2>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb' }}>
                ${totalAmount.toFixed(2)}
              </p>
            </div>
            <button onClick={handleCheckout} className="btn-success" style={{ width: '100%', fontSize: '1.125rem' }}>
              Proceed to Checkout
            </button>
          </div>
        </>
      )}

      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.375rem', fontSize: '0.875rem', border: '1px solid #d1d5db' }}>
        <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#1a1a1a' }}>API Endpoints:</p>
        <p style={{ color: '#6b7280' }}>GET /api/cart</p>
        <p style={{ color: '#6b7280' }}>PUT /api/cart/update/:itemId</p>
        <p style={{ color: '#6b7280' }}>DELETE /api/cart/remove/:itemId</p>
        <p style={{ color: '#6b7280' }}>DELETE /api/cart/clear</p>
      </div>
    </div>
  );
}
