window.NR = window.NR || {};
NR.Pages = NR.Pages || {};

NR.Pages.datasources = {
  render() {
    const state = NR.AppState.getState();

    return `
      <div class="datasources-page">
        <div class="page-header">
          <h2 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.server} Data Feeds & Governance</h2>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.activity} Connected Data Feeds</h3>
            <span class="topbar-badge data-mode-badge"><span class="badge-dot" aria-hidden="true"></span> DEMO MODE</span>
          </div>
          <div class="card-body">
            <div class="source-list">
              ${state.dataSources.map(s => NR.Components.dataSourceItem(s)).join('')}
            </div>
          </div>
        </div>

        <div class="card mt-md">
          <div class="card-header">
            <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.layers} Data Classification Standard</h3>
          </div>
          <div class="card-body">
            <div class="classification-grid">
              <div class="classification-item">
                <span class="source-type-badge status-pill-success">LIVE</span>
                <span class="text-sm">Currently received from an external live API</span>
              </div>
              <div class="classification-item">
                <span class="source-type-badge status-pill-info">OFFICIAL</span>
                <span class="text-sm">Published by a government or municipal public authority</span>
              </div>
              <div class="classification-item">
                <span class="source-type-badge status-pill-neutral">HISTORICAL</span>
                <span class="text-sm">Historical public dataset (accident & traffic history)</span>
              </div>
              <div class="classification-item">
                <span class="source-type-badge status-pill-warning">SIMULATED</span>
                <span class="text-sm">Real-time simulation engine (police deployment / incidents)</span>
              </div>
              <div class="classification-item">
                <span class="source-type-badge status-pill-info">DERIVED</span>
                <span class="text-sm">Calculated in real-time by Nagar Rakshak AI risk engine</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card mt-md">
          <div class="card-header">
            <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.shield} Privacy & Ethics Governance</h3>
          </div>
          <div class="card-body">
            <div class="privacy-content">
              <p>• This prototype uses public, anonymised, and simulated data only.</p>
              <p>• Police operational data is simulated and not sourced from any confidential system.</p>
              <p>• All deployment recommendations require authorised human approval before execution.</p>
              <p>• AI provides decision support rather than autonomous enforcement.</p>
              <p>• Production deployment would require authorised integrations, governance frameworks, and data protection compliance.</p>
              <p class="text-muted text-sm mt-sm">• Real-world deployment would integrate with authorised Nagpur Traffic Police systems under appropriate data governance agreements.</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    // No dynamic interactions needed
  }
};
