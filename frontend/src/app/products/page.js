'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { productsAPI, cartAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getAll();
      setProducts(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    if (!isAuthenticated()) {
      router.push('/');
      return;
    }

    try {
      await cartAPI.addItem(productId, 1);
      setSuccess('Added to cart successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to add to cart');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleViewDetails = (productId) => {
    router.push(`/products/${productId}`);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <div style={{ fontSize: '1.25rem', color: '#1a1a1a' }}>Loading products...</div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1a1a1a' }}>🛍️ Products</h1>
        <button
          onClick={fetchProducts}
          className="btn-primary"
        >
          🔄 Refresh
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      {products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: '#f3f4f6', borderRadius: '0.5rem', border: '2px solid #d1d5db' }}>
          <p style={{ fontSize: '1.25rem', color: '#1a1a1a', marginBottom: '0.5rem' }}>No products available</p>
          <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>API: GET /api/products</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {products.map((product) => (
            <div key={product.id} className="card" style={{ border: '2px solid #d1d5db' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1a1a1a' }}>
                {product.name}
              </h3>
              <p style={{ color: '#6b7280', marginBottom: '1rem', minHeight: '3rem' }}>
                {product.description || 'No description'}
              </p>
              <p style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '0.5rem' }}>
                ${product.price}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
                Stock: {product.stock !== null && product.stock !== undefined ? product.stock : 'N/A'}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => handleViewDetails(product.id)}
                  style={{ flex: 1, background: '#6b7280', color: 'white', padding: '0.625rem', borderRadius: '0.375rem', border: 'none', fontWeight: '500', cursor: 'pointer' }}
                >
                  View Details
                </button>
                <button
                  onClick={() => handleAddToCart(product.id)}
                  className="btn-success"
                  style={{ flex: 1 }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.375rem', fontSize: '0.875rem', border: '1px solid #d1d5db' }}>
        <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#1a1a1a' }}>API Endpoints:</p>
        <p style={{ color: '#6b7280' }}>GET /api/products</p>
        <p style={{ color: '#6b7280' }}>POST /api/cart/add (auth required)</p>
      </div>
    </div>
  );
}
