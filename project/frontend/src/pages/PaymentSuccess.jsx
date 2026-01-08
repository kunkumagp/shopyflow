import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import useStripeCheckout from '../hooks/useStripeCheckout';
import './PaymentSuccess.css';

/**
 * Payment Success Page
 * Displayed after successful Stripe payment
 */
const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { confirmPayment } = useStripeCheckout();
  
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const dealId = searchParams.get('deal_id');

    if (!sessionId) {
      setError('Invalid payment session');
      setLoading(false);
      return;
    }

    // Confirm payment with backend
    const verifyPayment = async () => {
      try {
        const response = await confirmPayment(sessionId);
        
        if (response.success) {
          setPaymentData(response.data);
        } else {
          setError('Payment verification failed');
        }
      } catch (err) {
        setError(err.message || 'Failed to verify payment');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [searchParams, confirmPayment]);

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  const handleDownloadReceipt = () => {
    // TODO: Implement receipt download
    alert('Receipt download will be implemented');
  };

  if (loading) {
    return (
      <div className="payment-success-container">
        <div className="loading-spinner">
          <div className="spinner-large"></div>
          <p>Verifying your payment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="payment-success-container">
        <div className="payment-error-card">
          <div className="error-icon-large">❌</div>
          <h1>Payment Verification Failed</h1>
          <p>{error}</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-success-container">
      <div className="payment-success-card">
        {/* Success Icon */}
        <div className="success-icon-wrapper">
          <div className="success-icon">✓</div>
        </div>

        {/* Success Message */}
        <h1 className="success-title">Payment Successful!</h1>
        <p className="success-subtitle">
          Thank you for your purchase. Your payment has been processed successfully.
        </p>

        {/* Payment Details */}
        {paymentData && (
          <div className="payment-details">
            <h2>Payment Details</h2>
            <div className="detail-row">
              <span className="detail-label">Amount Paid:</span>
              <span className="detail-value">
                ${parseFloat(paymentData.payment?.amount || 0).toFixed(2)}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Payment ID:</span>
              <span className="detail-value">#{paymentData.payment?.id}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Deal Status:</span>
              <span className="detail-value status-badge status-won">
                {paymentData.deal?.stage || 'Won'}
              </span>
            </div>
            {paymentData.lead && (
              <div className="detail-row">
                <span className="detail-label">Customer:</span>
                <span className="detail-value">{paymentData.lead.name}</span>
              </div>
            )}
          </div>
        )}

        {/* Next Steps */}
        <div className="next-steps">
          <h3>What's Next?</h3>
          <ul>
            <li>You'll receive a confirmation email shortly</li>
            <li>Our team will reach out to you within 24 hours</li>
            <li>Access your dashboard to track your progress</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button onClick={handleGoToDashboard} className="btn-primary">
            Go to Dashboard
          </button>
          <button onClick={handleDownloadReceipt} className="btn-secondary">
            Download Receipt
          </button>
        </div>

        {/* Support Link */}
        <p className="support-text">
          Need help? <a href="/support">Contact Support</a>
        </p>
      </div>
    </div>
  );
};

export default PaymentSuccess;
