import React from 'react';
import { useItemCounts } from '../../../store/useAppStore';

const StatusOverview: React.FC = () => {
  const counts = useItemCounts();

  return (
    <div className="status-overview">
      <div className="status-card status-fresh">
        <div className="status-count">{counts.fresh}</div>
        <div className="status-label">Fresh</div>
      </div>
      
      <div className="status-card status-expiring">
        <div className="status-count">{counts.expiring}</div>
        <div className="status-label">Expiring Soon</div>
      </div>
      
      <div className="status-card status-expired">
        <div className="status-count">{counts.expired}</div>
        <div className="status-label">Expired</div>
      </div>
    </div>
  );
};

export default StatusOverview; 