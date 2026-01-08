import apiClient from './apiClient';

/**
 * Stripe Service
 * Handles all Stripe-related API calls
 */
class StripeService {
  /**
   * Create a Stripe checkout session
   * @param {Object} data - { deal_id, amount, product_name }
   * @returns {Promise} - Session data with URL to redirect to Stripe
   */
  async createCheckoutSession(data) {
    try {
      const response = await apiClient.post('/stripe/create-session', data);
      return response.data;
    } catch (error) {
      console.error('Error creating Stripe session:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Confirm payment success
   * @param {string} sessionId - Stripe session ID
   * @returns {Promise} - Payment confirmation data
   */
  async confirmPayment(sessionId) {
    try {
      const response = await apiClient.post('/payment/success', { session_id: sessionId });
      return response.data;
    } catch (error) {
      console.error('Error confirming payment:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Handle payment cancellation
   * @param {number} dealId - Deal ID
   * @returns {Promise}
   */
  async handleCancellation(dealId) {
    try {
      const response = await apiClient.post('/stripe/cancel', { deal_id: dealId });
      return response.data;
    } catch (error) {
      console.error('Error handling cancellation:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get payment details
   * @param {number} paymentId - Payment ID
   * @returns {Promise}
   */
  async getPayment(paymentId) {
    try {
      const response = await apiClient.get(`/payments/${paymentId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching payment:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get all payments with filters
   * @param {Object} params - { status, deal_id, start_date, end_date, page, per_page }
   * @returns {Promise}
   */
  async getPayments(params = {}) {
    try {
      const response = await apiClient.get('/payments', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching payments:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get payment statistics
   * @param {Object} params - { start_date, end_date }
   * @returns {Promise}
   */
  async getStatistics(params = {}) {
    try {
      const response = await apiClient.get('/payments/statistics', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching payment statistics:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors
   * @param {Error} error
   * @returns {Error}
   */
  handleError(error) {
    if (error.response) {
      // Server responded with error
      const message = error.response.data?.message || 'An error occurred';
      const newError = new Error(message);
      newError.status = error.response.status;
      newError.data = error.response.data;
      return newError;
    } else if (error.request) {
      // Request made but no response
      return new Error('No response from server. Please check your connection.');
    } else {
      // Something else happened
      return new Error(error.message || 'An unexpected error occurred');
    }
  }
}

export default new StripeService();
