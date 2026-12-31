window.NR = window.NR || {};
NR.Pages = NR.Pages || {};

NR.Pages.deployment = {
  render() {
    const state = NR.AppState.getState();
    const ca = state.coverageAnalysis || { totalLocations: 0, highRiskCount: 0, coveredHighRisk: 0, uncoveredHighRisk: 0, coveragePercent: 0, officersDeployed: 0, officersAvailable: 0 };
    const deployed = state.officers.filter(o => o.status === 'DEPLOYED');
    const available = state.officers.filter(o => o.status === 'AVAILABLE');
    const enRoute = state.officers.filter(o => o.status === 'EN_ROUTE');
    const offDuty = state.officers.filter(o => o.status === 'OFF_DUTY');
    const pendingRecs = state.recommendations.filter(r => r.status === 'PENDING');
    const processedRecs = state.recommendations.filter(r => r.status !== 'PENDING');

    // Calculate recommended coverage
    const recCoverage = pendingRecs.length > 0 
      ? Math.min(100, ca.coveragePercent + (pendingRecs.length * 12))
      : ca.coveragePercent;

    return `
      <div class="deployment-page">
        <div class="page-header">
          <h2 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.shield} Police Deployment Center</h2>
          <div class="page-header-meta">
            <span class="data-classification">SIMULATED POLICE DEPLOYMENT</span>
          </div>
        </div>

        <!-- Coverage Comparison -->
        <div class="deployment-comparison">
          <div class="comparison-panel">
            <div class="comparison-title">CURRENT DEPLOYMENT</div>
            <div class="comparison-metrics">
              <div class="comparison-metric">
                <span class="comparison-value">${ca.officersDeployed}</span>
                <span class="comparison-label">Officers Deployed</span>
              </div>
              <div class="comparison-metric">
                <span class="comparison-value">${ca.coveredHighRisk}/${ca.highRiskCount}</span>
                <span class="comparison-label">High-Risk Covered</span>
              </div>
              <div class="comparison-metric">
                <span class="comparison-value text-danger">${ca.uncoveredHighRisk}</span>
                <span class="comparison-label">Uncovered High-Risk</span>
              </div>
              <div class="comparison-metric">
                <span class="comparison-value">${ca.coveragePercent}%</span>
                <span class="comparison-label">Coverage</span>
              </div>
            </div>
          </div>
          <div class="comparison-arrow" aria-hidden="true">→</div>
          <div class="comparison-panel comparison-recommended">
            <div class="comparison-title">AI RECOMMENDED</div>
            <div class="comparison-metrics">
              <div class="comparison-metric">
                <span class="comparison-value">${ca.officersDeployed + available.length}</span>
                <span class="comparison-label">Officers Deployed</span>
              </div>
              <div class="comparison-metric">
                <span class="comparison-value">${Math.min(ca.highRiskCount, ca.coveredHighRisk + pendingRecs.length)}/${ca.highRiskCount}</span>
                <span class="comparison-label">High-Risk Covered</span>
              </div>
              <div class="comparison-metric">
                <span class="comparison-value text-success">${Math.max(0, ca.uncoveredHighRisk - pendingRecs.length)}</span>
                <span class="comparison-label">Uncovered High-Risk</span>
              </div>
              <div class="comparison-metric">
                <span class="comparison-value text-success">${recCoverage}%</span>
                <span class="comparison-label">Coverage</span>
              </div>
            </div>
          </div>
        </div>
        <div class="text-xs text-muted text-center mb-md">SIMULATION METRICS — Based on AI deployment optimization analysis</div>

        <div class="dashboard-grid-2">
          <!-- Recommendations -->
          <div class="card">
            <div class="card-header">
              <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.shield} AI Deployment Recommendations</h3>
              <span class="text-muted text-sm">${pendingRecs.length} pending</span>
            </div>
            <div class="card-body">
              ${pendingRecs.length === 0 && processedRecs.length === 0
                ? NR.Components.emptyState(NR.Icons.check, 'No Recommendations', 'Current deployment is adequate for current risk levels.')
                : (pendingRecs.map(r => NR.Components.recommendationCard(r)).join('') + 
                   processedRecs.map(r => NR.Components.recommendationCard(r)).join(''))}
            </div>
          </div>

          <!-- Officers List -->
          <div class="card">
            <div class="card-header">
              <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.users} Personnel Roster</h3>
              <span class="text-muted text-sm">${state.officers.length} total</span>
            </div>
            <div class="card-body">
              <div class="officer-status-tabs">
                <span class="officer-tab text-sm">Deployed (${deployed.length})</span>
                <span class="officer-tab text-sm">Available (${available.length})</span>
                <span class="officer-tab text-sm">En Route (${enRoute.length})</span>
                <span class="officer-tab text-sm">Off Duty (${offDuty.length})</span>
              </div>
              ${state.officers.map(o => NR.Components.officerCard(o, state.locations)).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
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
  }
};
