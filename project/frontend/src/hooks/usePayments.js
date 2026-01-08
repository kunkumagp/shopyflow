import { useState, useEffect } from 'react';
import stripeService from '../services/stripeService';

export const usePayments = () => {
  const [payments, setPayments] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await stripeService.getPayments();
      // API returns {success: true, data: {current_page, data, ...}}
      const result = response.data || response;
      setPayments(result.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await stripeService.getStatistics();
      setStatistics(response);
    } catch (err) {
      console.error('Failed to fetch payment statistics:', err);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchStatistics();
  }, []);

  return {
    payments,
    statistics,
    loading,
    error,
    refetch: fetchPayments,
  };
};
