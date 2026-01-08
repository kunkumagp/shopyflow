import { useState } from 'react';
import stripeService from '../services/stripeService';

/**
 * Custom hook for Stripe checkout functionality
 */
const useStripeCheckout = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionData, setSessionData] = useState(null);

  /**
   * Create checkout session and redirect to Stripe
   * @param {Object} checkoutData - { deal_id, amount, product_name }
   */
  const createCheckout = async (checkoutData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await stripeService.createCheckoutSession(checkoutData);
      
      if (response.success && response.url) {
        setSessionData(response);
        
        // Redirect to Stripe checkout
        window.location.href = response.url;
        
        return response;
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      setError(err.message || 'Failed to create checkout session');
      setLoading(false);
      throw err;
    }
  };

  /**
   * Confirm payment after Stripe redirect
   * @param {string} sessionId - Stripe session ID from URL
   */
  const confirmPayment = async (sessionId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await stripeService.confirmPayment(sessionId);
      setLoading(false);
      return response;
    } catch (err) {
      setError(err.message || 'Failed to confirm payment');
      setLoading(false);
      throw err;
    }
  };

  /**
   * Handle payment cancellation
   * @param {number} dealId
   */
  const handleCancel = async (dealId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await stripeService.handleCancellation(dealId);
      setLoading(false);
      return response;
    } catch (err) {
      setError(err.message || 'Failed to handle cancellation');
      setLoading(false);
      throw err;
    }
  };

  /**
   * Reset hook state
   */
  const reset = () => {
    setLoading(false);
    setError(null);
    setSessionData(null);
  };

  return {
    loading,
    error,
    sessionData,
    createCheckout,
    confirmPayment,
    handleCancel,
    reset,
  };
};

export default useStripeCheckout;
