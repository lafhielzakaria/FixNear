import { useState } from 'react';
import HistoryTimeline from './HistoryTimeline';

const statusClasses = {
  assigned: 'status-assigned',
  in_progresse: 'status-progress',
  done: 'status-completed',
  notAssigned: 'status-open'
};

export default function InterventionCard({ intervention, statusLabel }) {
  const [expanded, setExpanded] = useState(true);
  const site = intervention.site || {};
  const history = [...(intervention.history || [])].sort(
    (first, second) => new Date(first.createdAt) - new Date(second.createdAt)
  );

  return (
    <article className="intervention-card">
      <div className="intervention-topline">
        <span className="record-reference">RECORD {intervention._id?.slice(-6).toUpperCase()}</span>
        <span className={`status-pill ${statusClasses[intervention.status] || ''}`}>{statusLabel}</span>
      </div>
      <div className="intervention-content">
        <div className="intervention-details">
          <h3>{intervention.title}</h3>
          <p>{intervention.description}</p>
          <div className="record-meta">
            <span>{site.name || 'Site not specified'}</span>
            <span>{site.address || 'Address unavailable'}</span>
            <span>Created {new Date(intervention.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <button className="history-toggle" onClick={() => setExpanded(value => !value)}>
          {expanded ? 'Hide history' : 'View history'}
        </button>
      </div>
      {expanded && (
        <div className="history-area">
          <div className="history-heading">
            <h4>Activity timeline</h4>
            <span>{history.length} {history.length === 1 ? 'event' : 'events'}</span>
          </div>
          <HistoryTimeline history={history} />
        </div>
      )}
    </article>
  );
}
