import React, { useState } from 'react';
import { useLeads } from '../hooks/useLeads';
import Card from '../components/Card';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import './LeadsPage.css';

const LeadsPage = () => {
  const [filters, setFilters] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    source: 'website',
    status: 'new',
  });
  const [formErrors, setFormErrors] = useState({});

  const { leads, loading, pagination, createLead, updateLead, deleteLead, markAsLost, refetch } = useLeads(filters);

  const getStatusBadgeVariant = (status) => {
    const variants = {
      new: 'info',
      contacted: 'primary',
      qualified: 'warning',
      converted: 'success',
      lost: 'danger',
    };
    return variants[status] || 'secondary';
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (value) => <strong>{value}</strong>,
    },
    {
      key: 'email',
      header: 'Email',
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (value) => value || '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (value) => (
        <Badge variant={getStatusBadgeVariant(value)}>
          {value.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (value) => <Badge variant="secondary">{value}</Badge>,
    },
    {
      key: 'created_at',
      header: 'Created',
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (_, lead) => (
        <div className="action-buttons">
          <button 
            className="btn-icon"
            onClick={(e) => {
              e.stopPropagation();
              handleEditLead(lead);
            }}
            title="Edit"
          >
            ✏️
          </button>
          {lead.status !== 'lost' && (
            <button 
              className="btn-icon"
              onClick={(e) => {
                e.stopPropagation();
                handleMarkAsLost(lead.id);
              }}
              title="Mark as Lost"
            >
              ❌
            </button>
          )}
          <button 
            className="btn-icon"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteLead(lead.id);
            }}
            title="Delete"
          >
            🗑️
          </button>
        </div>
      ),
    },
  ];

  const handleSearch = () => {
    setFilters({
      ...filters,
      search: searchTerm,
      status: statusFilter,
    });
  };

  const handleCreateLead = () => {
    setSelectedLead(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      source: 'website',
      status: 'new',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEditLead = (lead) => {
    setSelectedLead(lead);
    setFormData({
      name: lead.name,
      email: lead.email,
      phone: lead.phone || '',
      source: lead.source,
      status: lead.status,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Email is invalid';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      if (selectedLead) {
        await updateLead(selectedLead.id, formData);
      } else {
        await createLead(formData);
      }
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      setFormErrors({ submit: error.message });
    }
  };

  const handleMarkAsLost = async (id) => {
    if (window.confirm('Are you sure you want to mark this lead as lost?')) {
      try {
        await markAsLost(id);
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleDeleteLead = async (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await deleteLead(id);
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (formErrors[e.target.name]) {
      setFormErrors({ ...formErrors, [e.target.name]: '' });
    }
  };

  return (
    <div className="leads-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Leads Management</h1>
          <p className="page-subtitle">Manage and track all your leads</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreateLead}>
          + New Lead
        </button>
      </div>

      <Card>
        <div className="filters">
          <div className="search-bar">
            <input
              type="text"
              className="input"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <select
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="converted">Converted</option>
            <option value="lost">Lost</option>
          </select>
          <button className="btn btn-primary" onClick={handleSearch}>
            Search
          </button>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={leads}
        loading={loading}
        emptyMessage="No leads found. Create your first lead!"
      />

      {pagination.total > 0 && (
        <div className="pagination">
          <span className="pagination-info">
            Showing {leads.length} of {pagination.total} leads
          </span>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedLead ? 'Edit Lead' : 'Create New Lead'}
        size="md"
        footer={
          <>
            <button 
              className="btn btn-secondary" 
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handleSubmit}
            >
              {selectedLead ? 'Update' : 'Create'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="lead-form">
          {formErrors.submit && (
            <div className="alert alert-error">{formErrors.submit}</div>
          )}
          
          <div className="form-group">
            <label className="input-label">Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              className={`input ${formErrors.name ? 'error' : ''}`}
              placeholder="John Doe"
            />
            {formErrors.name && <div className="input-error">{formErrors.name}</div>}
          </div>

          <div className="form-group">
            <label className="input-label">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleFormChange}
              className={`input ${formErrors.email ? 'error' : ''}`}
              placeholder="john@example.com"
            />
            {formErrors.email && <div className="input-error">{formErrors.email}</div>}
          </div>

          <div className="form-group">
            <label className="input-label">Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleFormChange}
              className="input"
              placeholder="+1 (555) 123-4567"
            />
          </div>

          <div className="form-group">
            <label className="input-label">Source</label>
            <select
              name="source"
              value={formData.source}
              onChange={handleFormChange}
              className="input"
            >
              <option value="website">Website</option>
              <option value="referral">Referral</option>
              <option value="social">Social Media</option>
              <option value="email">Email Campaign</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="input-label">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleFormChange}
              className="input"
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LeadsPage;
