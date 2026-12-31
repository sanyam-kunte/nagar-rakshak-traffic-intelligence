window.NR = window.NR || {};
NR.Pages = NR.Pages || {};

NR.Pages.locations = {
  render() {
    const state = NR.AppState.getState();
    const locations = [...state.locations].sort((a, b) => (b.riskData?.riskScore || 0) - (a.riskData?.riskScore || 0));

    return `
      <div class="locations-page">
        <div class="page-header">
          <h2 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.pin} Monitored Nagpur Corridors</h2>
          <div class="page-header-meta">
            <span class="text-muted">${locations.length} locations monitored</span>
          </div>
        </div>

        <div class="locations-filters" role="group" aria-label="Filter locations by risk level">
          <button class="filter-btn active" data-filter="all">All (${locations.length})</button>
          <button class="filter-btn" data-filter="HIGH">High Risk (${locations.filter(l => l.riskData?.riskLevel === 'HIGH').length})</button>
          <button class="filter-btn" data-filter="MEDIUM">Medium Risk (${locations.filter(l => l.riskData?.riskLevel === 'MEDIUM').length})</button>
          <button class="filter-btn" data-filter="LOW">Low Risk (${locations.filter(l => l.riskData?.riskLevel === 'LOW').length})</button>
        </div>

        <div class="locations-grid" id="locationsGrid">
          ${locations.map((loc, i) => {
            const rd = loc.riskData || { riskScore: 0, riskLevel: 'LOW', factors: [], explanation: '' };
            const coverage = NR.Utils.coverageStatus(loc.id, state.officers);
            return `
              <div class="location-detail-card" data-location-id="${loc.id}" data-risk-level="${rd.riskLevel}" tabindex="0" role="button" aria-label="${loc.name}, Risk Score ${rd.riskScore}">
                <div class="location-detail-top">
                  <div class="location-detail-rank">#${String(i + 1).padStart(2, '0')}</div>
                  <div class="location-detail-info">
                    <div class="location-detail-name">${loc.name}</div>
                    <div class="text-muted text-sm">${loc.area} • ${loc.roadType.replace(/_/g, ' ')}</div>
                  </div>
                  <div class="location-detail-score" style="color: ${NR.Utils.riskColor(rd.riskLevel)}">
                    ${rd.riskScore}<span class="text-muted">/100</span>
                  </div>
                </div>
                <div class="location-detail-badges">
                  ${NR.Components.riskBadge(rd.riskLevel)}
                  ${NR.Components.coverageBadge(coverage)}
                  <span class="text-xs text-muted" style="display:inline-flex; align-items:center; gap:3px;">${NR.Icons.user} ${coverage.officers} deployed</span>
                </div>
                <div class="location-detail-factors">
                  ${NR.Components.riskFactorBars(rd.factors ? rd.factors.slice(0, 3) : [])}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  afterRender() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.location-detail-card').forEach(card => {
          if (filter === 'all' || card.dataset.riskLevel === filter) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });

    // Card clicks
    document.querySelectorAll('.location-detail-card').forEach(el => {
      el.addEventListener('click', () => {
        if (NR.App) NR.App.showLocationPanel(el.dataset.locationId);
      });
    });
  }
};
