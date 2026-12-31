window.NR = window.NR || {};

NR.Components = {
  // Metric card for dashboard (Neutral card + semantic tag indicator)
  metricCard(label, value, icon, trend, trendType) {
    const trendClass = trendType === 'up-bad' || trendType === 'down-bad' ? 'status-pill-danger' : 
                       trendType === 'up-good' || trendType === 'down-good' ? 'status-pill-success' : 'status-pill-neutral';
    const trendHtml = trend ? `<span class="metric-trend ${trendClass}">${trend}</span>` : '';
    
    return `
      <div class="metric-card">
        <div class="metric-card-top">
          <div class="metric-card-icon" aria-hidden="true">${icon}</div>
          ${trendHtml}
        </div>
        <div class="metric-card-body">
          <div class="metric-card-value">${value}</div>
          <div class="metric-card-label">${label}</div>
        </div>
      </div>`;
  },

  // Risk badge
  riskBadge(level) {
    return `<span class="risk-badge ${NR.Utils.riskClass(level)}">${level} RISK</span>`;
  },

  // Risk score display
  riskScoreDisplay(score, level) {
    return `
      <div class="risk-score-display">
        <div class="risk-score-box ${NR.Utils.riskClass(level)}">
          <span class="risk-score-value">${score}</span>
          <span class="risk-score-max">/100</span>
        </div>
        ${this.riskBadge(level)}
      </div>`;
  },

  // Coverage badge
  coverageBadge(coverageInfo) {
    return `<span class="coverage-badge ${coverageInfo.class}">${coverageInfo.label}</span>`;
  },

  // Location card (for ranked list)
  locationCard(location, rank, officers) {
    const rd = location.riskData || { riskScore: 0, riskLevel: 'LOW' };
    const coverage = NR.Utils.coverageStatus(location.id, officers);
    const topFactor = rd.factors && rd.factors.length > 0 ? rd.factors[0].name : 'N/A';
    return `
      <div class="location-card" data-location-id="${location.id}">
        <div class="location-card-rank">${String(rank).padStart(2, '0')}</div>
        <div class="location-card-body">
          <div class="location-card-name">${location.name}</div>
          <div class="location-card-area text-muted text-sm">${location.area} • ${location.roadType.replace(/_/g, ' ')}</div>
          <div class="location-card-meta">
            <span class="text-muted text-xs">Primary factor: <strong>${topFactor}</strong></span>
          </div>
        </div>
        <div class="location-card-right">
          <div class="location-card-score ${NR.Utils.riskClass(rd.riskLevel)}">${rd.riskScore}</div>
          <div class="location-card-badges">
            ${this.riskBadge(rd.riskLevel)}
            ${this.coverageBadge(coverage)}
          </div>
        </div>
      </div>`;
  },

  // Incident card
  incidentCard(incident) {
    const iconSvg = incident.type === 'ACCIDENT' ? NR.Icons.alert :
                    incident.type === 'CONGESTION_SPIKE' ? NR.Icons.car :
                    incident.type === 'ROAD_OBSTRUCTION' ? NR.Icons.cone :
                    incident.type === 'ILLEGAL_PARKING' ? NR.Icons.parking :
                    incident.type === 'PUBLIC_EVENT' ? NR.Icons.users : NR.Icons.rain;

    const severityLabel = incident.severity >= 0.7 ? 'CRITICAL' : incident.severity >= 0.5 ? 'HIGH' : incident.severity >= 0.3 ? 'MEDIUM' : 'LOW';
    const severityClass = incident.severity >= 0.7 ? 'risk-high' : incident.severity >= 0.5 ? 'risk-high' : incident.severity >= 0.3 ? 'risk-medium' : 'risk-low';

    return `
      <div class="incident-card" data-incident-id="${incident.id}">
        <div class="incident-card-icon" aria-hidden="true">${iconSvg}</div>
        <div class="incident-card-body">
          <div class="incident-card-type">${incident.typeName}</div>
          <div class="incident-card-location text-muted text-sm">${incident.locationName}</div>
          <div class="incident-card-time text-xs text-muted">${NR.Utils.formatRelative(incident.timestamp)} • ${incident.source}</div>
        </div>
        <div class="incident-card-right">
          <span class="risk-badge ${severityClass}">${severityLabel}</span>
          <span class="incident-status status-${incident.status.toLowerCase()}">${incident.status}</span>
          ${incident.status === 'ACTIVE' ? `<button class="btn btn-secondary btn-sm resolve-incident-btn" data-incident-id="${incident.id}" aria-label="Resolve Incident ${incident.typeName}">Resolve</button>` : ''}
        </div>
      </div>`;
  },

  // Officer card
  officerCard(officer, locations) {
    const loc = locations.find(l => l.id === officer.currentLocationId);
    const locText = loc ? `📍 Assigned: ${loc.name}` : (officer.status === 'AVAILABLE' ? 'Available for deployment' : 'Off duty');
    const statusClass = officer.status === 'DEPLOYED' ? 'status-pill-info' :
                        officer.status === 'AVAILABLE' ? 'status-pill-success' :
                        officer.status === 'EN_ROUTE' ? 'status-pill-warning' : 'status-pill-neutral';
    return `
      <div class="officer-card" data-officer-id="${officer.id}">
        <div class="officer-card-avatar">
          ${officer.name.charAt(0)}
        </div>
        <div class="officer-card-body">
          <div class="officer-card-name">${officer.name}</div>
          <div class="officer-card-detail text-muted text-sm">${officer.rank} • Badge: <code>${officer.badge}</code></div>
          <div class="officer-card-location text-xs text-muted">
            ${locText}
          </div>
        </div>
        <div class="officer-card-right">
          <span class="status-indicator-pill ${statusClass}">● ${officer.status}</span>
        </div>
      </div>`;
  },

  // Recommendation card
  recommendationCard(rec) {
    const priorityClass = rec.priority === 'URGENT' ? 'risk-high' : rec.priority === 'HIGH' ? 'risk-medium' : 'risk-low';
    return `
      <div class="recommendation-card" data-rec-id="${rec.id}">
        <div class="rec-header">
          <span class="risk-badge ${priorityClass}">${rec.priority} PRIORITY</span>
          <span class="rec-timestamp text-xs text-muted">${NR.Utils.formatRelative(rec.timestamp)}</span>
        </div>
        <div class="rec-body">
          <div class="rec-type">${rec.type} Recommendation • <strong>${rec.officerName}</strong></div>
          <div class="rec-route">
            <span class="rec-from">${rec.fromLocationName || 'Available Pool'}</span>
            <span class="rec-arrow" aria-hidden="true">→</span>
            <span class="rec-to">${rec.toLocationName}</span>
          </div>
          <div class="rec-reason text-sm">${rec.reason}</div>
          <div class="rec-metrics text-xs text-muted">
            Projected Impact: Risk ${rec.riskBefore.score} → ${rec.riskAfter.score} | Coverage ${rec.riskBefore.coveragePercent}% → ${rec.riskAfter.coveragePercent}%
          </div>
        </div>
        <div class="rec-actions">
          ${rec.status === 'PENDING' ? `
            <button class="btn btn-primary btn-sm accept-rec-btn" data-rec-id="${rec.id}" aria-label="Accept deployment recommendation for ${rec.officerName}">
              ${NR.Icons.check} Accept & Deploy
            </button>
            <button class="btn btn-secondary btn-sm reject-rec-btn" data-rec-id="${rec.id}" aria-label="Reject recommendation">
              ${NR.Icons.x} Reject
            </button>
          ` : `<span class="rec-status-badge rec-${rec.status.toLowerCase()}">${rec.status}</span>`}
        </div>
      </div>`;
  },

  // Data source item
  dataSourceItem(source) {
    const statusDot = source.status === 'CONNECTED' || source.status === 'ACTIVE' ? 'status-active' :
                      source.status === 'AVAILABLE' ? 'status-warning' : 'status-danger';
    return `
      <div class="source-item">
        <span class="status-dot ${statusDot}" aria-hidden="true"></span>
        <span class="source-name font-semibold">${source.name}</span>
        <span class="source-type-badge">${source.type}</span>
        <span class="source-provider text-muted text-sm">${source.provider}</span>
        <span class="source-updated text-xs text-muted">${source.lastUpdated ? NR.Utils.formatRelative(source.lastUpdated) : 'Not connected'}</span>
      </div>`;
  },

  // Risk factor breakdown bars
  riskFactorBars(factors) {
    if (!factors || factors.length === 0) return '<p class="text-muted">No data available</p>';
    return factors.map(f => `
      <div class="risk-factor-row">
        <div class="risk-factor-label">
          <span>${f.name}</span>
          <span class="text-muted text-xs font-mono">${(f.value * 100).toFixed(0)}%</span>
        </div>
        <div class="risk-factor-bar">
          <div class="risk-factor-fill ${NR.Utils.riskClass(f.level)}" style="width: ${f.value * 100}%"></div>
        </div>
      </div>
    `).join('');
  },

  // Empty state
  emptyState(icon, title, description) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon" aria-hidden="true">${icon}</div>
        <div class="empty-state-title">${title}</div>
        <div class="empty-state-desc">${description}</div>
      </div>`;
  }
};
