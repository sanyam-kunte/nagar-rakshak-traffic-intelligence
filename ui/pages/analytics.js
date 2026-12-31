window.NR = window.NR || {};
NR.Pages = NR.Pages || {};

NR.Pages.analytics = {
  charts: [],

  render() {
    return `
      <div class="analytics-page">
        <div class="page-header">
          <h2 style="display:flex; align-items:center; gap:0.5rem;">${NR.Icons.analytics} Analytics & Traffic Intelligence</h2>
        </div>

        <div class="dashboard-grid-2">
          <div class="card">
            <div class="card-header"><h3>Risk Distribution</h3></div>
            <div class="card-body"><div class="chart-container"><canvas id="chartRiskDist"></canvas></div></div>
          </div>
          <div class="card">
            <div class="card-header"><h3>Top Risk Locations</h3></div>
            <div class="card-body"><div class="chart-container"><canvas id="chartTopRisk"></canvas></div></div>
          </div>
          <div class="card">
            <div class="card-header"><h3>Risk Factor Analysis</h3></div>
            <div class="card-body"><div class="chart-container"><canvas id="chartFactors"></canvas></div></div>
          </div>
          <div class="card">
            <div class="card-header"><h3>Police Coverage Overview</h3></div>
            <div class="card-body"><div class="chart-container"><canvas id="chartCoverage"></canvas></div></div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    // Destroy previous charts
    this.charts.forEach(c => c.destroy());
    this.charts = [];

    const state = NR.AppState.getState();
    const locations = state.locations;
    const high = locations.filter(l => l.riskData?.riskLevel === 'HIGH').length;
    const med = locations.filter(l => l.riskData?.riskLevel === 'MEDIUM').length;
    const low = locations.filter(l => l.riskData?.riskLevel === 'LOW').length;

    const chartDefaults = {
      color: '#94a3b8',
      borderColor: 'rgba(255, 255, 255, 0.08)',
      font: { family: "'Plus Jakarta Sans', sans-serif" }
    };
    Chart.defaults.color = chartDefaults.color;
    Chart.defaults.borderColor = chartDefaults.borderColor;

    // 1. Risk Distribution Doughnut
    const ctx1 = document.getElementById('chartRiskDist');
    if (ctx1) {
      this.charts.push(new Chart(ctx1, {
        type: 'doughnut',
        data: {
          labels: ['High Risk', 'Medium Risk', 'Low Risk'],
          datasets: [{ data: [high, med, low], backgroundColor: ['#dc2626', '#d97706', '#16a34a'], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
      }));
    }

    // 2. Top Risk Bar Chart
    const ctx2 = document.getElementById('chartTopRisk');
    if (ctx2) {
      const sorted = [...locations].sort((a, b) => (b.riskData?.riskScore || 0) - (a.riskData?.riskScore || 0)).slice(0, 10);
      this.charts.push(new Chart(ctx2, {
        type: 'bar',
        data: {
          labels: sorted.map(l => l.name.length > 15 ? l.name.substring(0, 15) + '...' : l.name),
          datasets: [{
            label: 'Risk Score',
            data: sorted.map(l => l.riskData?.riskScore || 0),
            backgroundColor: sorted.map(l => NR.Utils.riskColor(l.riskData?.riskLevel || 'LOW')),
            borderRadius: 4
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', scales: { x: { max: 100, grid: { color: 'rgba(255, 255, 255, 0.06)' } }, y: { grid: { display: false } } }, plugins: { legend: { display: false } } }
      }));
    }

    // 3. Risk Factor Radar
    const ctx3 = document.getElementById('chartFactors');
    if (ctx3) {
      const avgFactors = {};
      const factorNames = Object.keys(NR.RiskEngine.WEIGHTS);
      factorNames.forEach(f => {
        const vals = locations.map(l => l.dynamicFactors?.[f] || 0);
        avgFactors[f] = vals.reduce((s, v) => s + v, 0) / vals.length;
      });
      this.charts.push(new Chart(ctx3, {
        type: 'radar',
        data: {
          labels: factorNames.map(f => f.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())),
          datasets: [{
            label: 'Avg Factor Level',
            data: factorNames.map(f => avgFactors[f]),
            backgroundColor: 'rgba(37, 99, 235, 0.15)',
            borderColor: '#2563eb',
            pointBackgroundColor: '#2563eb',
            pointBorderColor: '#ffffff'
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { r: { beginAtZero: true, max: 1, grid: { color: 'rgba(255, 255, 255, 0.08)' }, angleLines: { color: 'rgba(255, 255, 255, 0.08)' } } } }
      }));
    }

    // 4. Coverage Pie
    const ctx4 = document.getElementById('chartCoverage');
    if (ctx4) {
      const covered = locations.filter(l => {
        const offs = state.officers.filter(o => o.currentLocationId === l.id && o.status === 'DEPLOYED');
        return offs.length >= 1;
      }).length;
      const uncovered = locations.length - covered;
      this.charts.push(new Chart(ctx4, {
        type: 'doughnut',
        data: {
          labels: ['Covered', 'Uncovered'],
          datasets: [{ data: [covered, uncovered], backgroundColor: ['#2563eb', '#dc2626'], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
      }));
    }
  }
};
