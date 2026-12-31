window.NR = window.NR || {};
NR.Pages = NR.Pages || {};

NR.Pages.dashboard = {
  render() {
    const state = NR.AppState.getState();
    const locations = [...state.locations].sort((a, b) => (b.riskData?.riskScore || 0) - (a.riskData?.riskScore || 0));
    const highRisk = locations.filter(l => l.riskData?.riskLevel === 'HIGH');
    const medRisk = locations.filter(l => l.riskData?.riskLevel === 'MEDIUM');
    const lowRisk = locations.filter(l => l.riskData?.riskLevel === 'LOW');
    const activeIncidents = state.incidents.filter(i => i.status === 'ACTIVE');
    const deployed = state.officers.filter(o => o.status === 'DEPLOYED');
    const available = state.officers.filter(o => o.status === 'AVAILABLE');
    const uncoveredHigh = highRisk.filter(l => {
      const assigned = state.officers.filter(o => o.currentLocationId === l.id && o.status === 'DEPLOYED');
      return assigned.length === 0;
    });
    const avgRisk = locations.length > 0 ? Math.round(locations.reduce((s, l) => s + (l.riskData?.riskScore || 0), 0) / locations.length) : 0;
    const cityRiskLevel = avgRisk >= 60 ? 'ELEVATED RISK' : avgRisk >= 40 ? 'MODERATE RISK' : 'NORMAL / STABLE';
    const cityRiskColor = avgRisk >= 60 ? 'var(--risk-high)' : avgRisk >= 40 ? 'var(--risk-medium)' : 'var(--risk-low)';

    const topRec = state.recommendations.find(r => r.status === 'PENDING');

    return `
      <div class="dashboard-page">
        <!-- City Risk Status Banner -->
        <div class="city-risk-banner" style="border-left: 4px solid ${cityRiskColor}">
          <div class="city-risk-left">
            <div class="city-risk-label">NAGPUR MUNICIPALITY • TRAFFIC RISK READINESS</div>
            <div class="city-risk-level" style="color: ${cityRiskColor}">${cityRiskLevel}</div>
          </div>
          <div class="city-risk-score">
            <span class="city-risk-number" style="color: ${cityRiskColor}">${avgRisk}</span>
            <span class="city-risk-max">/100</span>
          </div>
        </div>

        <!-- Metrics Grid -->
        <div class="dashboard-grid">
          ${NR.Components.metricCard('City Risk Index', avgRisk, NR.Icons.target, `${cityRiskLevel}`, avgRisk >= 60 ? 'up-bad' : 'neutral')}
          ${NR.Components.metricCard('High-Risk Corridors', highRisk.length, NR.Icons.alert, `${highRisk.length} Priority`, highRisk.length > 0 ? 'up-bad' : 'neutral')}
          ${NR.Components.metricCard('Medium-Risk Corridors', medRisk.length, NR.Icons.activity, 'Monitor', 'neutral')}
          ${NR.Components.metricCard('Low-Risk Corridors', lowRisk.length, NR.Icons.check, 'Stable', 'up-good')}
          ${NR.Components.metricCard('Active Incidents', activeIncidents.length, NR.Icons.zap, activeIncidents.length > 0 ? 'Requires Action' : 'All Clear', activeIncidents.length > 0 ? 'up-bad' : 'up-good')}
          ${NR.Components.metricCard('Uncovered High-Risk', uncoveredHigh.length, NR.Icons.alert, uncoveredHigh.length > 0 ? 'Coverage Gap' : 'Fully Covered', uncoveredHigh.length > 0 ? 'up-bad' : 'up-good')}
          ${NR.Components.metricCard('Available Personnel', available.length, NR.Icons.user, 'Ready for Dispatch', 'up-good')}
          ${NR.Components.metricCard('Deployed Personnel', deployed.length, NR.Icons.shield, 'On Field', 'neutral')}
        </div>

        <div class="dashboard-grid-2">
          <!-- AI Priority Locations -->
          <div class="card">
            <div class="card-header">
              <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.target} AI Priority Locations</h3>
              <span class="text-muted text-sm">Ranked by risk score</span>
            </div>
            <div class="card-body">
              ${locations.slice(0, 5).map((l, i) => NR.Components.locationCard(l, i + 1, state.officers)).join('')}
            </div>
          </div>

          <!-- Right Column -->
          <div class="flex flex-col gap-md">
            <!-- Active Incidents -->
            <div class="card">
              <div class="card-header">
                <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.alert} Active Incidents</h3>
                <span class="text-muted text-sm">${activeIncidents.length} active</span>
              </div>
              <div class="card-body">
                ${activeIncidents.length === 0 
                  ? NR.Components.emptyState(NR.Icons.check, 'No Active Incidents', 'All clear. Use the Simulate Incident button to test the system.')
                  : activeIncidents.slice(0, 5).map(i => NR.Components.incidentCard(i)).join('')}
              </div>
            </div>

            <!-- Top AI Recommendation -->
            <div class="card">
              <div class="card-header">
                <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.shield} AI Deployment Recommendation</h3>
              </div>
              <div class="card-body">
                ${topRec 
                  ? NR.Components.recommendationCard(topRec)
                  : NR.Components.emptyState(NR.Icons.check, 'No Pending Recommendations', 'Current deployment coverage is adequate.')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    // Location card clicks
    document.querySelectorAll('.location-card').forEach(el => {
      el.addEventListener('click', () => {
        const locId = el.dataset.locationId;
        if (locId && NR.App) NR.App.showLocationPanel(locId);
      });
    });

    // Accept/Reject buttons
    document.querySelectorAll('.accept-rec-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (NR.Audio) NR.Audio.playDispatch();
        NR.AppState.dispatch('ACCEPT_RECOMMENDATION', { recommendationId: btn.dataset.recId });
        NR.Utils.showToast('✓ Recommendation accepted. Officer deployed.', 'success');
      });
    });

    document.querySelectorAll('.reject-rec-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        NR.AppState.dispatch('REJECT_RECOMMENDATION', { recommendationId: btn.dataset.recId });
        NR.Utils.showToast('Recommendation rejected.', 'warning');
      });
    });

    // Resolve incident buttons
    document.querySelectorAll('.resolve-incident-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        NR.AppState.dispatch('RESOLVE_INCIDENT', { incidentId: btn.dataset.incidentId });
        NR.Utils.showToast('Incident resolved.', 'success');
      });
    });
  }
};
