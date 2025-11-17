'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { logout, isAuthenticated, isAdmin } from '../lib/auth';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const [isAuth, setIsAuth] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Check auth status on every route change
    setIsAuth(isAuthenticated());
    setIsAdminUser(isAdmin());
  }, [pathname]);

  const handleLogout = () => {
    logout();
    setIsAuth(false);
    setIsAdminUser(false);
  };

  return (
    <nav style={{ background: '#1e40af', color: 'white', borderBottom: '2px solid #1e3a8a' }}>
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-3">
          <Link 
            href="/" 
            style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', textDecoration: 'none' }}
          >
            🛒 E-Commerce Store
          </Link>
          
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Link 
              href="/products" 
              style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}
            >
              Products
            </Link>
            
            {isAuth ? (
              <>
                <Link 
                  href="/cart" 
                  style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}
                >
                  Cart
                </Link>
                <Link 
                  href="/orders" 
                  style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}
                >
                  Orders
                </Link>
                {isAdminUser && (
                  <Link 
                    href="/admin/products" 
                    style={{ 
                      color: 'white', 
                      textDecoration: 'none', 
                      fontWeight: '500',
                      background: '#7c3aed',
                      padding: '0.5rem 1rem',
                      borderRadius: '0.375rem'
                    }}
                  >
                    Admin Panel
                  </Link>
                )}
                <button 
                  onClick={handleLogout}
                  style={{
                    background: '#dc2626',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link 
                href="/" 
                style={{
                  background: '#16a34a',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.375rem',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
