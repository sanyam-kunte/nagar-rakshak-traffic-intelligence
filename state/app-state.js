window.NR = window.NR || {};

window.NR.AppState = (function() {
  let state = {
    locations: [],
    officers: [],
    incidents: [],
    recommendations: [],
    coverageAnalysis: null,
    dataSources: [
      { name: 'Nagpur Map', provider: 'OpenStreetMap / Leaflet', status: 'CONNECTED', type: 'LIVE', lastUpdated: Date.now() },
      { name: 'Traffic Data', provider: 'Demo Traffic Provider', status: 'CONNECTED', type: 'SIMULATED', lastUpdated: Date.now() },
      { name: 'Weather', provider: 'Demo Weather Provider', status: 'CONNECTED', type: 'SIMULATED', lastUpdated: Date.now() },
      { name: 'Government Data', provider: 'Open Government Data (data.gov.in)', status: 'AVAILABLE', type: 'OFFICIAL', lastUpdated: null },
      { name: 'Police Deployment', provider: 'Simulated Deployment', status: 'CONNECTED', type: 'SIMULATED', lastUpdated: Date.now() },
      { name: 'AI Risk Engine', provider: 'Nagar Rakshak Risk Engine v1.0', status: 'ACTIVE', type: 'DERIVED', lastUpdated: Date.now() },
      { name: 'Incident Reports', provider: 'Incident Simulator', status: 'CONNECTED', type: 'SIMULATED', lastUpdated: Date.now() }
    ]
  };

  const subscribers = [];

  function notify() {
    subscribers.forEach(cb => cb(state));
  }

  function getAssignedOfficersCount(locId) {
    return state.officers.filter(o => o.currentLocationId === locId && o.status === 'DEPLOYED').length;
  }

  function recalculateRisk() {
    state.locations.forEach(loc => {
      // apply incident modifiers if any
      const activeIncidents = state.incidents.filter(i => i.status === 'ACTIVE' && i.locationId === loc.id);
      
      // base dynamic factors (restore to base simulated values if not overridden)
      const dynamicFactors = { ...loc.baseDynamicFactors };
      
      activeIncidents.forEach(inc => {
        if (inc.riskModifiers) {
          for (const [key, val] of Object.entries(inc.riskModifiers)) {
            dynamicFactors[key] = Math.max(dynamicFactors[key] || 0, val);
          }
        }
      });
      
      loc.dynamicFactors = dynamicFactors;
      const officersCount = getAssignedOfficersCount(loc.id);
      loc.riskData = window.NR.RiskEngine.calculateRisk(loc, officersCount);
    });
  }

  function generateRecommendations() {
    const deployment = window.NR.DeploymentEngine.generateRecommendations(state.locations, state.officers);
    state.recommendations = deployment.recommendations;
    state.coverageAnalysis = deployment.coverageAnalysis;
  }

  return {
    getState: () => state,
    
    subscribe: (cb) => {
      subscribers.push(cb);
      return () => {
        const idx = subscribers.indexOf(cb);
        if (idx > -1) subscribers.splice(idx, 1);
      };
    },

    dispatch: (action, payload) => {
      console.log('Action dispatched:', action, payload);
      switch(action) {
        case 'INIT':
          // Deep copy to avoid mutating source constants
          state.locations = JSON.parse(JSON.stringify(window.NR.LOCATIONS));
          state.officers = JSON.parse(JSON.stringify(window.NR.OFFICERS_INITIAL));
          
          // Seed initial dynamic factors scaled to location baseRisk
          state.locations.forEach(loc => {
            const r = loc.baseRisk / 100;
            loc.baseDynamicFactors = {
              congestion: Math.min(1.0, Math.max(0.2, (r * 0.90) + (Math.random() * 0.10))),
              accidentHistory: Math.min(1.0, Math.max(0.2, (r * 0.85) + (Math.random() * 0.10))),
              violationRate: Math.min(1.0, Math.max(0.15, (r * 0.80) + (Math.random() * 0.15))),
              averageSpeed: Math.min(1.0, Math.max(0.2, (r * 0.70) + (Math.random() * 0.20))),
              illegalParking: Math.min(1.0, Math.max(0.1, (r * 0.65) + (Math.random() * 0.20))),
              roadObstruction: Math.random() > 0.75 ? 0.70 : 0.05,
              weatherImpact: 0.20 + (Math.random() * 0.15),
              roadwork: Math.random() > 0.85 ? 0.75 : 0.0,
              eventImpact: Math.random() > 0.90 ? 0.80 : 0.0,
              activeIncident: 0
            };
            loc.dynamicFactors = { ...loc.baseDynamicFactors };
          });
          
          recalculateRisk();
          generateRecommendations();
          break;

        case 'RECALCULATE_RISK':
          recalculateRisk();
          generateRecommendations();
          break;

        case 'SIMULATE_INCIDENT':
          const loc = state.locations.find(l => l.id === payload.locationId);
          if (loc) {
            const inc = window.NR.IncidentSimulator.simulateIncident(loc.id, loc.name, payload.incidentType);
            if (inc) state.incidents.push(inc);
            recalculateRisk();
            generateRecommendations();
          }
          break;

        case 'RESOLVE_INCIDENT':
          window.NR.IncidentSimulator.resolveIncident(payload.incidentId);
          const resolved = state.incidents.find(i => i.id === payload.incidentId);
          if (resolved) resolved.status = 'RESOLVED';
          recalculateRisk();
          generateRecommendations();
          break;

        case 'ACCEPT_RECOMMENDATION':
          const rec = state.recommendations.find(r => r.id === payload.recommendationId);
          if (rec) {
            const officer = state.officers.find(o => o.id === rec.officerId);
            if (officer) {
              officer.currentLocationId = rec.toLocationId;
              officer.status = 'DEPLOYED';
              rec.status = 'ACCEPTED';
              // Keep recommendations array as is, but mark accepted
              recalculateRisk();
              generateRecommendations(); // Re-run to update other pending recs
            }
          }
          break;

        case 'REJECT_RECOMMENDATION':
          const rRec = state.recommendations.find(r => r.id === payload.recommendationId);
          if (rRec) {
            rRec.status = 'REJECTED';
            // Force re-evaluating without this specific recommendation isn't strictly necessary for a simple demo,
            // we just filter it out or leave it marked rejected.
          }
          break;
          
        case 'UPDATE_OFFICER':
          const off = state.officers.find(o => o.id === payload.officerId);
          if (off) {
            Object.assign(off, payload.updates);
            recalculateRisk();
            generateRecommendations();
          }
          break;
      }
      
      notify();
    }
  };
})();
