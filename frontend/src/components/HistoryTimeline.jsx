const eventLabels = {
  created: 'Intervention reported',
  assigned: 'Intervention assigned',
  started: 'Work started',
  completed: 'Intervention completed'
};

export default function HistoryTimeline({ history }) {
  if (!history.length) {
    return <p className="empty-history">No activity has been recorded for this intervention.</p>;
  }

  return (
    <ol className="history-timeline">
      {history.map((event, index) => (
        <li className="history-event" key={event._id || `${event.action}-${index}`}>
          <span className="timeline-marker" />
          <div className="event-content">
            <div className="event-title-row">
              <strong>{eventLabels[event.action] || event.action}</strong>
              <time dateTime={event.createdAt}>
                {new Date(event.createdAt).toLocaleString()}
              </time>
            </div>
            <p>
              {event.actor?.name || 'Project user'}
              {event.status ? ` · ${event.status.replace('_', ' ')}` : ''}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
