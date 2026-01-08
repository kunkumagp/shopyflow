import React from 'react';
import { useDeals } from '../hooks/useDeals';
import Card from '../components/Card';
import Badge from '../components/Badge';
import './DealsPage.css';

const DealsPage = () => {
  const { deals, loading, updateDealStage, updateDealStatus } = useDeals();

  const stages = ['open', 'negotiation', 'won', 'lost'];

  const getDealsByStage = (stage) => {
    return deals.filter(deal => {
      if (stage === 'won' || stage === 'lost') {
        return deal.status === stage;
      }
      return deal.stage === stage && deal.status === 'open';
    });
  };

  const getStageTitle = (stage) => {
    const titles = {
      open: 'Open Deals',
      negotiation: 'Negotiation',
      won: 'Won',
      lost: 'Lost',
    };
    return titles[stage];
  };

  const getStageColor = (stage) => {
    const colors = {
      open: '#3b82f6',
      negotiation: '#f59e0b',
      won: '#10b981',
      lost: '#ef4444',
    };
    return colors[stage];
  };

  const handleDragStart = (e, deal) => {
    e.dataTransfer.setData('dealId', deal.id);
    e.dataTransfer.setData('currentStage', deal.stage);
  };

  const handleDrop = async (e, newStage) => {
    e.preventDefault();
    const dealId = e.dataTransfer.getData('dealId');
    
    try {
      if (newStage === 'won' || newStage === 'lost') {
        await updateDealStatus(parseInt(dealId), newStage);
      } else {
        await updateDealStage(parseInt(dealId), newStage);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading deals...</p>
      </div>
    );
  }

  return (
    <div className="deals-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Deals Pipeline</h1>
          <p className="page-subtitle">Drag and drop deals to update their stage</p>
        </div>
      </div>

      <div className="pipeline">
        {stages.map(stage => {
          const stageDeals = getDealsByStage(stage);
          const totalValue = stageDeals.reduce((sum, deal) => sum + parseFloat(deal.value || 0), 0);
          
          return (
            <div
              key={stage}
              className="pipeline-column"
              onDrop={(e) => handleDrop(e, stage)}
              onDragOver={handleDragOver}
            >
              <div 
                className="column-header"
                style={{ borderTopColor: getStageColor(stage) }}
              >
                <h3>{getStageTitle(stage)}</h3>
                <Badge variant="secondary">{stageDeals.length}</Badge>
              </div>
              <div className="column-value">
                ${totalValue.toFixed(2)}
              </div>
              <div className="column-body">
                {stageDeals.length === 0 ? (
                  <div className="empty-column">
                    No deals in this stage
                  </div>
                ) : (
                  stageDeals.map(deal => (
                    <div
                      key={deal.id}
                      className="deal-card"
                      draggable
                      onDragStart={(e) => handleDragStart(e, deal)}
                    >
                      <div className="deal-header">
                        <h4>{deal.lead?.name || 'Unknown Lead'}</h4>
                        <Badge 
                          variant={deal.status === 'won' ? 'success' : deal.status === 'lost' ? 'danger' : 'info'}
                          size="sm"
                        >
                          {deal.status}
                        </Badge>
                      </div>
                      <div className="deal-value">
                        ${parseFloat(deal.value || 0).toFixed(2)}
                      </div>
                      <div className="deal-meta">
                        <span>📧 {deal.lead?.email}</span>
                        <span>📅 {new Date(deal.created_at).toLocaleDateString()}</span>
                      </div>
                      {deal.lead?.phone && (
                        <div className="deal-phone">
                          📞 {deal.lead.phone}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="pipeline-stats">
        <Card title="Pipeline Statistics">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-label">Total Deals</div>
              <div className="stat-value">{deals.length}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Total Value</div>
              <div className="stat-value">
                ${deals.reduce((sum, deal) => sum + parseFloat(deal.value || 0), 0).toFixed(2)}
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Won Deals</div>
              <div className="stat-value">{deals.filter(d => d.status === 'won').length}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Conversion Rate</div>
              <div className="stat-value">
                {deals.length > 0 
                  ? ((deals.filter(d => d.status === 'won').length / deals.length) * 100).toFixed(1) 
                  : 0}%
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DealsPage;
