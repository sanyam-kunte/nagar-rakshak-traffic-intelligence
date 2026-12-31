window.NR = window.NR || {};
NR.Pages = NR.Pages || {};

NR.Pages.heatmap = {
  render() {
    const state = NR.AppState.getState();
    const locations = [...state.locations].sort((a, b) => (b.riskData?.riskScore || 0) - (a.riskData?.riskScore || 0));
    const layers = NR.MapManager.getLayerStates();

    return `
      <div class="heatmap-page">
        <div class="heatmap-layout">
          <!-- Map -->
          <div class="heatmap-map-area">
            <div id="heatmapMapContainer" class="map-container"></div>
            <!-- Layer Controls -->
            <div class="map-controls" role="group" aria-label="Map Layer Filters">
              <button class="map-control-btn ${layers.heat ? 'active' : ''}" data-layer="heat" title="Toggle Heatmap" aria-pressed="${layers.heat}">
                ${NR.Icons.layers} Heatmap
              </button>
              <button class="map-control-btn ${layers.risk ? 'active' : ''}" data-layer="risk" title="Toggle Risk Markers" aria-pressed="${layers.risk}">
                ${NR.Icons.pin} Risk Markers
              </button>
              <button class="map-control-btn ${layers.incidents ? 'active' : ''}" data-layer="incidents" title="Toggle Incidents" aria-pressed="${layers.incidents}">
                ${NR.Icons.alert} Incidents
              </button>
              <button class="map-control-btn ${layers.coverage ? 'active' : ''}" data-layer="coverage" title="Toggle Coverage" aria-pressed="${layers.coverage}">
                ${NR.Icons.shield} Police Coverage
              </button>
            </div>
            <!-- Legend -->
            <div class="map-legend" role="region" aria-label="Risk Legend">
              <div class="legend-title">Risk Level</div>
              <div class="legend-item"><span class="legend-dot" style="background:#ef4444"></span> High (70–100)</div>
              <div class="legend-item"><span class="legend-dot" style="background:#f59e0b"></span> Medium (40–69)</div>
              <div class="legend-item"><span class="legend-dot" style="background:#22c55e"></span> Low (0–39)</div>
            </div>
          </div>
          <!-- Ranked Locations Sidebar -->
          <div class="heatmap-sidebar">
            <div class="heatmap-sidebar-header">
              <h3 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.target} Risk Ranking</h3>
              <span class="text-muted text-sm">${locations.length} locations</span>
            </div>
            <div class="heatmap-sidebar-list">
              ${locations.map((l, i) => NR.Components.locationCard(l, i + 1, state.officers)).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    const state = NR.AppState.getState();
    // Initialize map
    NR.MapManager.init('heatmapMapContainer');
    NR.MapManager.updateMarkers(state.locations, state.officers, (locId) => {
      if (NR.App) NR.App.showLocationPanel(locId);
    });
    NR.MapManager.updateHeatmap(state.locations);
    NR.MapManager.updateIncidentMarkers(state.incidents, state.locations);

    // Layer toggle buttons
    document.querySelectorAll('.map-control-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const layer = btn.dataset.layer;
        const isActive = NR.MapManager.toggleLayer(layer);
        btn.classList.toggle('active', isActive);
      });
    });

    // Location cards
    document.querySelectorAll('.location-card').forEach(el => {
      el.addEventListener('click', () => {
        const locId = el.dataset.locationId;
        const loc = state.locations.find(l => l.id === locId);
        if (loc) {
          NR.MapManager.focusLocation(loc.latitude, loc.longitude, 16);
          if (NR.App) NR.App.showLocationPanel(locId);
        }
      });
    });
  }
};
