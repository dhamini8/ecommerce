'use client';

import { useState, useEffect } from 'react';
import { productsAPI } from '@/lib/api';

export default function ProductManager() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: '',
        sku: '',
        imageUrl: '',
    });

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const productData = {
                ...formData,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock),
            };

            if (editingProduct) {
                await productsAPI.update(editingProduct.id, productData);
                setSuccess('Product updated successfully!');
            } else {
                await productsAPI.create(productData);
                setSuccess('Product created successfully!');
            }

            setShowForm(false);
            setEditingProduct(null);
            setFormData({ name: '', description: '', price: '', stock: '', category: '', sku: '', imageUrl: '' });
            fetchProducts();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message || 'Failed to save product');
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            description: product.description || '',
            price: product.price.toString(),
            stock: product.stock?.toString() || '',
            category: product.category || '',
            sku: product.sku || '',
            imageUrl: product.imageUrl || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (productId) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        try {
            await productsAPI.delete(productId);
            setSuccess('Product deleted successfully!');
            fetchProducts();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message || 'Failed to delete product');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingProduct(null);
        setFormData({ name: '', description: '', price: '', stock: '', category: '', sku: '', imageUrl: '' });
        setError('');
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.25rem', color: '#1a1a1a' }}>Loading...</div>;
    }

    return (
        <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1a1a1a' }}>
                Manage Products
            </h2>

            {error && <div className="alert-error">{error}</div>}
            {success && <div className="alert-success">{success}</div>}

            <div style={{ marginBottom: '1.5rem' }}>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary"
                    style={{ fontSize: '1rem' }}
                >
                    {showForm ? '✖ Cancel' : '➕ Add New Product'}
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '2rem', border: '2px solid #2563eb', background: '#eff6ff' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem', color: '#1a1a1a' }}>
                        {editingProduct ? '✏️ Edit Product' : '➕ Add New Product'}
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                                    Product Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    style={{ width: '100%' }}
                                    required
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                                    Price *
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                    style={{ width: '100%' }}
                                    required
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                                    Stock
                                </label>
                                <input
                                    type="number"
                                    value={formData.stock}
                                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                    style={{ width: '100%' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                                    Category
                                </label>
                                <input
                                    type="text"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    style={{ width: '100%' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                                    SKU
                                </label>
                                <input
                                    type="text"
                                    value={formData.sku}
                                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                    style={{ width: '100%' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                                    Image URL
                                </label>
                                <input
                                    type="url"
                                    value={formData.imageUrl}
                                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                    style={{ width: '100%' }}
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>
                        </div>

                        {formData.imageUrl && (
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                                    Image Preview
                                </label>
                                <img
                                    src={formData.imageUrl}
                                    alt="Preview"
                                    style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '0.5rem', border: '2px solid #d1d5db' }}
                                    onError={(e) => {
                                        e.target.src = 'https://via.placeholder.com/150?text=Invalid+URL';
                                    }}
                                />
                            </div>
                        )}

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                style={{ width: '100%', minHeight: '100px' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                type="submit"
                                className="btn-success"
                            >
                                {editingProduct ? '✓ Update Product' : '✓ Create Product'}
                            </button>
                            <button
                                type="button"
                                onClick={handleCancel}
                                style={{ background: '#6b7280', color: 'white', padding: '0.625rem 1.25rem', borderRadius: '0.375rem', border: 'none', fontWeight: '500', cursor: 'pointer' }}
                            >
                                ✖ Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {products.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', background: '#f3f4f6', borderRadius: '0.5rem', border: '2px solid #d1d5db' }}>
                        <p style={{ fontSize: '1.25rem', color: '#1a1a1a' }}>No products available</p>
                    </div>
                ) : (
                    products.map((product) => (
                        <div key={product.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', border: '2px solid #d1d5db' }}>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '0.25rem' }}>
                                    {product.name}
                                </h3>
                                <p style={{ color: '#6b7280', marginBottom: '0.5rem' }}>{product.description || 'No description'}</p>
                                <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '0.25rem' }}>
                                    ${product.price}
                                </p>
                                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                    Stock: {product.stock !== null && product.stock !== undefined ? product.stock : 'N/A'} |
                                    Category: {product.category || 'N/A'} |
                                    SKU: {product.sku || 'N/A'}
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                                <button
                                    onClick={() => handleEdit(product)}
                                    style={{ background: '#f59e0b', color: 'white', padding: '0.625rem 1rem', borderRadius: '0.375rem', border: 'none', fontWeight: '500', cursor: 'pointer' }}
                                >
                                    ✏️ Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(product.id)}
                                    className="btn-danger"
                                >
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
