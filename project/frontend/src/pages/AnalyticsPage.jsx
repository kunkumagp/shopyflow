import React from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import Card from '../components/Card';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import './AnalyticsPage.css';

const AnalyticsPage = () => {
  const { analytics, loading } = useAnalytics();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="empty-container">
        <p>No analytics data available</p>
      </div>
    );
  }

  // Prepare data for charts
  const funnelData = analytics.funnel ? [
    { name: 'New Leads', value: analytics.funnel.new_leads || 0 },
    { name: 'Contacted', value: analytics.funnel.contacted_leads || 0 },
    { name: 'Qualified', value: analytics.funnel.qualified_leads || 0 },
    { name: 'Converted', value: analytics.funnel.converted_leads || 0 },
  ] : [];

  const statusData = analytics.leads_by_status 
    ? Object.entries(analytics.leads_by_status).map(([status, count]) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: count,
      }))
    : [];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const trendsData = analytics.trends || [];

  return (
    <div className="analytics-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Track your marketing performance</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <Card>
          <div className="metric-card">
            <div className="metric-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
              👥
            </div>
            <div className="metric-content">
              <div className="metric-label">Total Leads</div>
              <div className="metric-value">{analytics.total_leads || 0}</div>
              <div className="metric-change positive">↑ This month</div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="metric-card">
            <div className="metric-icon" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              💼
            </div>
            <div className="metric-content">
              <div className="metric-label">Total Deals</div>
              <div className="metric-value">{analytics.total_deals || 0}</div>
              <div className="metric-change positive">↑ Active</div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="metric-card">
            <div className="metric-icon" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
              💰
            </div>
            <div className="metric-content">
              <div className="metric-label">Total Revenue</div>
              <div className="metric-value">
                ${parseFloat(analytics.total_revenue || 0).toFixed(2)}
              </div>
              <div className="metric-change positive">↑ All time</div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="metric-card">
            <div className="metric-icon" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
              📈
            </div>
            <div className="metric-content">
              <div className="metric-label">Conversion Rate</div>
              <div className="metric-value">
                {parseFloat(analytics.conversion_rate || 0).toFixed(1)}%
              </div>
              <div className="metric-change">Leads to Deals</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="charts-row">
        <Card title="Sales Funnel" className="chart-card">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={funnelData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Leads by Status" className="chart-card">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Trends Chart */}
      {trendsData.length > 0 && (
        <Card title="Performance Trends (Last 30 Days)">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={trendsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="leads" 
                stroke="#6366f1" 
                strokeWidth={2}
                name="Leads"
              />
              <Line 
                type="monotone" 
                dataKey="deals" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Deals"
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#f59e0b" 
                strokeWidth={2}
                name="Revenue ($)"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Additional Stats */}
      <div className="stats-row">
        <Card title="Lead Sources">
          <div className="stats-list">
            {analytics.leads_by_source && Object.entries(analytics.leads_by_source).map(([source, count]) => (
              <div key={source} className="stat-row">
                <span className="stat-label">{source}</span>
                <span className="stat-value">{count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Deal Stages">
          <div className="stats-list">
            {analytics.deals_by_stage && Object.entries(analytics.deals_by_stage).map(([stage, count]) => (
              <div key={stage} className="stat-row">
                <span className="stat-label">{stage}</span>
                <span className="stat-value">{count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Recent Activity">
          <div className="activity-list">
            <div className="activity-item">
              <span className="activity-icon">✅</span>
              <span>New leads this week: {analytics.total_leads || 0}</span>
            </div>
            <div className="activity-item">
              <span className="activity-icon">💼</span>
              <span>Active deals: {analytics.total_deals || 0}</span>
            </div>
            <div className="activity-item">
              <span className="activity-icon">💰</span>
              <span>Revenue this month: ${parseFloat(analytics.total_revenue || 0).toFixed(2)}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsPage;
