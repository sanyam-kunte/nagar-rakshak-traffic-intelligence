window.NR = window.NR || {};
NR.Pages = NR.Pages || {};

NR.Pages.incidents = {
  render() {
    const state = NR.AppState.getState();
    const active = state.incidents.filter(i => i.status === 'ACTIVE');
    const resolved = state.incidents.filter(i => i.status === 'RESOLVED');

    return `
      <div class="incidents-page">
        <div class="page-header">
          <h2 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.alert} Live Incident Monitoring</h2>
          <button class="btn btn-danger btn-sm" id="btnSimulateFromPage" aria-label="Simulate Incident">
            ${NR.Icons.zap} Simulate Incident
          </button>
        </div>

        <div class="dashboard-grid">
          ${NR.Components.metricCard('Active Incidents', active.length, NR.Icons.alert, active.length > 0 ? 'Action Required' : 'All Clear', active.length > 0 ? 'up-bad' : 'up-good')}
          ${NR.Components.metricCard('Resolved Incidents', resolved.length, NR.Icons.check, 'Dispatched & Cleared', 'up-good')}
          ${NR.Components.metricCard('Total Logged Events', state.incidents.length, NR.Icons.analytics, '24h Cycle', 'neutral')}
        </div>

        <div class="card mt-md">
          <div class="card-header">
            <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.alert} Active Incidents (${active.length})</h3>
          </div>
          <div class="card-body">
            ${active.length === 0 
              ? NR.Components.emptyState(NR.Icons.check, 'No Active Incidents', 'Use the Simulate Incident button to test the incident response flow.')
              : active.map(i => NR.Components.incidentCard(i)).join('')}
          </div>
        </div>

        ${resolved.length > 0 ? `
        <div class="card mt-md">
          <div class="card-header">
            <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.check} Resolved Incidents (${resolved.length})</h3>
          </div>
          <div class="card-body">
            ${resolved.map(i => NR.Components.incidentCard(i)).join('')}
          </div>
        </div>` : ''}
      </div>
    `;
  },

  afterRender() {
    const btn = document.getElementById('btnSimulateFromPage');
    if (btn) {
      btn.addEventListener('click', () => {
        if (NR.App) NR.App.openIncidentModal();
      });
    }

    document.querySelectorAll('.resolve-incident-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        NR.AppState.dispatch('RESOLVE_INCIDENT', { incidentId: btn.dataset.incidentId });
        NR.Utils.showToast('Incident resolved. Risk recalculating...', 'success');
      });
    });
  }
};
