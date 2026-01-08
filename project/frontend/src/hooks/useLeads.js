import { useState, useEffect } from 'react';
import { leadService } from '../services/leadService';

export const useLeads = (filters = {}) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 15,
  });

  const fetchLeads = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const response = await leadService.getLeads({ ...filters, page });
      setLeads(response.data);
      setPagination({
        currentPage: response.current_page,
        lastPage: response.last_page,
        total: response.total,
        perPage: response.per_page,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  };

  const createLead = async (data) => {
    try {
      const newLead = await leadService.createLead(data);
      setLeads([newLead, ...leads]);
      return newLead;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to create lead');
    }
  };

  const updateLead = async (id, data) => {
    try {
      const updatedLead = await leadService.updateLead(id, data);
      setLeads(leads.map(lead => lead.id === id ? updatedLead : lead));
      return updatedLead;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to update lead');
    }
  };

  const deleteLead = async (id) => {
    try {
      await leadService.deleteLead(id);
      setLeads(leads.filter(lead => lead.id !== id));
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to delete lead');
    }
  };

  const markAsLost = async (id) => {
    try {
      const updatedLead = await leadService.markAsLost(id);
      setLeads(leads.map(lead => lead.id === id ? updatedLead : lead));
      return updatedLead;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to mark lead as lost');
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [JSON.stringify(filters)]);

  return {
    leads,
    loading,
    error,
    pagination,
    fetchLeads,
    createLead,
    updateLead,
    deleteLead,
    markAsLost,
    refetch: fetchLeads,
  };
};
