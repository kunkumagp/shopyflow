import { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';

export const useDeals = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDeals = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/deals');
      setDeals(response.data.data || response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch deals');
    } finally {
      setLoading(false);
    }
  };

  const updateDealStage = async (id, stage) => {
    try {
      const response = await apiClient.patch(`/deals/${id}`, { stage });
      setDeals(deals.map(deal => deal.id === id ? response.data : deal));
      return response.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to update deal');
    }
  };

  const updateDealStatus = async (id, status) => {
    try {
      const response = await apiClient.patch(`/deals/${id}`, { status });
      setDeals(deals.map(deal => deal.id === id ? response.data : deal));
      return response.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to update deal');
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  return {
    deals,
    loading,
    error,
    fetchDeals,
    updateDealStage,
    updateDealStatus,
    refetch: fetchDeals,
  };
};
