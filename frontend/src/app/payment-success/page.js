'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const orderId = searchParams.get('order_id');

    if (!sessionId || !orderId) {
      setError('Missing payment information');
      setVerifying(false);
      return;
    }

    verifyPayment(sessionId, orderId);
  }, [searchParams]);

  const verifyPayment = async (sessionId, orderId) => {
    try {
      console.log('Verifying payment:', { sessionId, orderId });
      
      // Call the verify endpoint
      const response = await fetch(`http://localhost:8080/api/checkout/verify/${sessionId}`);
      
      if (!response.ok) {
        throw new Error('Payment verification failed');
      }

      console.log('Payment verified successfully');
      
      // Wait 2 seconds then redirect
      setTimeout(() => {
        router.push(`/orders/${orderId}`);
      }, 2000);
      
    } catch (err) {
      console.error('Verification error:', err);
      setError(err.message || 'Failed to verify payment');
      setVerifying(false);
    }
  };

  if (error) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div className="card" style={{ maxWidth: '32rem', textAlign: 'center', border: '2px solid #dc2626' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '1rem' }}>
            Payment Verification Failed
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>{error}</p>
          <button onClick={() => router.push('/orders')} className="btn-primary">
            Go to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="card" style={{ maxWidth: '32rem', textAlign: 'center', border: '2px solid #16a34a' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#16a34a', marginBottom: '1rem' }}>
          Payment Successful!
        </h1>
        <p style={{ fontSize: '1.125rem', color: '#1a1a1a', marginBottom: '1.5rem' }}>
          {verifying ? 'Verifying your payment...' : 'Your order has been confirmed.'}
        </p>
        
        {verifying ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
            <div className="spinner" style={{
              width: '1.5rem',
              height: '1.5rem',
              border: '3px solid #e5e7eb',
              borderTopColor: '#2563eb',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            <span style={{ color: '#6b7280' }}>Please wait...</span>
          </div>
        ) : (
          <p style={{ color: '#6b7280' }}>Redirecting to your orders...</p>
        )}
        
        <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}
