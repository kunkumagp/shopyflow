import React from 'react';
import { usePayments } from '../hooks/usePayments';
import Card from '../components/Card';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';
import './PaymentsPage.css';

const PaymentsPage = () => {
  const { payments, statistics, loading } = usePayments();

  const getStatusBadgeVariant = (status) => {
    const variants = {
      succeeded: 'success',
      pending: 'warning',
      failed: 'danger',
      refunded: 'secondary',
    };
    return variants[status] || 'secondary';
  };

  const columns = [
    {
      key: 'lead',
      header: 'Customer',
      render: (_, payment) => (
        <div>
          <div><strong>{payment.lead?.name || 'Unknown'}</strong></div>
          <div style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>
            {payment.lead?.email || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (value) => (
        <strong style={{ color: 'var(--success-600)' }}>
          ${parseFloat(value).toFixed(2)}
        </strong>
      ),
    },
    {
      key: 'stripe_status',
      header: 'Status',
      render: (value) => (
        <Badge variant={getStatusBadgeVariant(value)}>
          {value.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'stripe_payment_intent',
      header: 'Payment ID',
      render: (value) => (
        <code style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>
          {value ? value.substring(0, 20) + '...' : '—'}
        </code>
      ),
    },
    {
      key: 'paid_at',
      header: 'Date',
      render: (value) => value ? new Date(value).toLocaleString() : '—',
    },
  ];

  return (
    <div className="payments-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Track all payment transactions</p>
        </div>
      </div>

      {statistics && (
        <div className="stats-cards">
          <Card>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#d1fae5' }}>💰</div>
              <div>
                <div className="stat-label">Total Revenue</div>
                <div className="stat-value">${statistics.total_revenue?.toFixed(2) || '0.00'}</div>
              </div>
            </div>
          </Card>
          <Card>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#dbeafe' }}>✅</div>
              <div>
                <div className="stat-label">Successful Payments</div>
                <div className="stat-value">{statistics.successful_payments || 0}</div>
              </div>
            </div>
          </Card>
          <Card>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#fee2e2' }}>❌</div>
              <div>
                <div className="stat-label">Failed Payments</div>
                <div className="stat-value">{statistics.failed_payments || 0}</div>
              </div>
            </div>
          </Card>
          <Card>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#fef3c7' }}>📊</div>
              <div>
                <div className="stat-label">Average Order</div>
                <div className="stat-value">${statistics.average_order_value?.toFixed(2) || '0.00'}</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      <Card title="All Transactions">
        <DataTable
          columns={columns}
          data={payments}
          loading={loading}
          emptyMessage="No payments yet"
        />
      </Card>
    </div>
  );
};

export default PaymentsPage;
