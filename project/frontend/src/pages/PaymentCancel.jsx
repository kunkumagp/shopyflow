import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import useStripeCheckout from '../hooks/useStripeCheckout';
import './PaymentCancel.css';

/**
 * Payment Cancel Page
 * Displayed when user cancels Stripe payment
 */
const PaymentCancel = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { handleCancel } = useStripeCheckout();
  
  const [dealId, setDealId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const dealIdParam = searchParams.get('deal_id');
    
    if (dealIdParam) {
      setDealId(dealIdParam);
      
      // Notify backend about cancellation
      handleCancel(parseInt(dealIdParam))
        .catch(err => console.error('Error handling cancellation:', err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [searchParams, handleCancel]);

  const handleRetry = () => {
    // Redirect back to pricing or checkout page
    navigate('/pricing');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="payment-cancel-container">
        <div className="loading-spinner">
          <div className="spinner-large"></div>
          <p>Processing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-cancel-container">
      <div className="payment-cancel-card">
        {/* Cancel Icon */}
        <div className="cancel-icon-wrapper">
          <div className="cancel-icon">✕</div>
        </div>

        {/* Cancel Message */}
        <h1 className="cancel-title">Payment Cancelled</h1>
        <p className="cancel-subtitle">
          Your payment was cancelled. No charges have been made to your account.
        </p>

        {/* Information Box */}
        <div className="info-box">
          <h3>What happened?</h3>
          <p>
            You chose to cancel the payment process. Your cart is still saved, 
            and you can complete your purchase at any time.
          </p>
        </div>

        {/* Reasons to Complete Purchase */}
        <div className="benefits-section">
          <h3>Why complete your purchase?</h3>
          <ul>
            <li>
              <span className="benefit-icon">🚀</span>
              <div>
                <strong>Instant Access</strong>
                <p>Get started with our platform immediately</p>
              </div>
            </li>
            <li>
              <span className="benefit-icon">💯</span>
              <div>
                <strong>30-Day Money-Back Guarantee</strong>
                <p>Risk-free trial with full refund option</p>
              </div>
            </li>
            <li>
              <span className="benefit-icon">🎯</span>
              <div>
                <strong>Exclusive Features</strong>
                <p>Access premium automation tools</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button onClick={handleRetry} className="btn-primary">
            Complete Purchase
          </button>
          <button onClick={handleGoHome} className="btn-secondary">
            Return to Home
          </button>
        </div>

        {/* Support Link */}
        <p className="support-text">
          Have questions? <a href="/support">Contact our support team</a>
        </p>
      </div>
    </div>
  );
};

export default PaymentCancel;
