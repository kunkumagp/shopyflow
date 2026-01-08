import React, { useState } from 'react';
import useStripeCheckout from '../hooks/useStripeCheckout';
import './StripeCheckoutButton.css';

/**
 * Stripe Checkout Button Component
 * Displays a button that creates a Stripe checkout session when clicked
 */
const StripeCheckoutButton = ({ 
  dealId, 
  amount, 
  productName = 'ShopyFlow Product',
  buttonText = 'Proceed to Payment',
  className = '',
  disabled = false,
  onSuccess,
  onError 
}) => {
  const { loading, error, createCheckout } = useStripeCheckout();
  const [localError, setLocalError] = useState(null);

  const handleCheckout = async () => {
    // Validate inputs
    if (!dealId || !amount) {
      const errorMsg = 'Deal ID and amount are required';
      setLocalError(errorMsg);
      if (onError) onError(errorMsg);
      return;
    }

    if (amount <= 0) {
      const errorMsg = 'Amount must be greater than zero';
      setLocalError(errorMsg);
      if (onError) onError(errorMsg);
      return;
    }

    setLocalError(null);

    try {
      const response = await createCheckout({
        deal_id: dealId,
        amount: amount,
        product_name: productName,
      });

      if (onSuccess) {
        onSuccess(response);
      }
    } catch (err) {
      setLocalError(err.message);
      if (onError) {
        onError(err.message);
      }
    }
  };

  const displayError = error || localError;

  return (
    <div className={`stripe-checkout-container ${className}`}>
      <button
        onClick={handleCheckout}
        disabled={disabled || loading}
        className={`stripe-checkout-button ${loading ? 'loading' : ''}`}
      >
        {loading ? (
          <>
            <span className="spinner"></span>
            Processing...
          </>
        ) : (
          buttonText
        )}
      </button>
      
      {displayError && (
        <div className="stripe-checkout-error">
          <span className="error-icon">⚠️</span>
          {displayError}
        </div>
      )}
    </div>
  );
};

export default StripeCheckoutButton;
