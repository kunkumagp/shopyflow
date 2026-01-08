import apiClient from './apiClient';
import axios from 'axios';

/**
 * Lead Service
 * Handles all lead-related API calls
 */
class LeadService {
  /**
   * Create a new lead
   * @param {Object} data - { name, email, phone, source }
   * @returns {Promise}
   */
  async createLead(data) {
    try {
      // Fetch CSRF cookie first (use axios directly to avoid /api prefix)
      console.log('Fetching CSRF cookie...');
      const baseURL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8000';
      await axios.get(`${baseURL}/sanctum/csrf-cookie`, {
        withCredentials: true
      });
      
      console.log('Creating lead with data:', data);
      const response = await apiClient.post('/leads', data);
      console.log('Lead created successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating lead:', error);
      console.error('Error response:', error.response);
      console.error('Error message:', error.message);
      throw this.handleError(error);
    }
  }

  /**
   * Get all leads with filters
   * @param {Object} params - { status, source, search, sort_by, sort_order, page, per_page }
   * @returns {Promise}
   */
  async getLeads(params = {}) {
    try {
      const response = await apiClient.get('/leads', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching leads:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get a specific lead
   * @param {number} leadId
   * @returns {Promise}
   */
  async getLead(leadId) {
    try {
      const response = await apiClient.get(`/leads/${leadId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching lead:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Update a lead
   * @param {number} leadId
   * @param {Object} data - { name, email, phone, source, status }
   * @returns {Promise}
   */
  async updateLead(leadId, data) {
    try {
      const response = await apiClient.put(`/leads/${leadId}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating lead:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Mark lead as lost
   * @param {number} leadId
   * @param {string} reason
   * @returns {Promise}
   */
  async markAsLost(leadId, reason = '') {
    try {
      const response = await apiClient.post(`/leads/${leadId}/lost`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error marking lead as lost:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Delete a lead
   * @param {number} leadId
   * @returns {Promise}
   */
  async deleteLead(leadId) {
    try {
      const response = await apiClient.delete(`/leads/${leadId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting lead:', error);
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
      const message = error.response.data?.message || 'An error occurred';
      const newError = new Error(message);
      newError.status = error.response.status;
      newError.data = error.response.data;
      return newError;
    } else if (error.request) {
      return new Error('No response from server. Please check your connection.');
    } else {
      return new Error(error.message || 'An unexpected error occurred');
    }
  }
}

export default new LeadService();
