window.NR = window.NR || {};

NR.App = (function() {
  let currentPage = 'landing';

  // Page title mapping
  const PAGE_TITLES = {
    landing: 'Public Intelligence Portal',
    login: 'Police Authority Gateway',
    dashboard: 'Command Center',
    heatmap: 'Risk Heatmap',
    locations: 'Locations',
    deployment: 'Police Deployment',
    incidents: 'Incidents',
    analytics: 'Analytics',
    datasources: 'Data Sources'
  };

  function init() {
    // Initialize application state
    NR.AppState.dispatch('INIT');

    // Subscribe to state changes
    NR.AppState.subscribe(() => {
      if (currentPage !== 'landing' && currentPage !== 'login') {
        renderCurrentPage();
      }
    });

    // Subscribe to auth state changes
    if (NR.AuthState) {
      NR.AuthState.subscribe((user) => {
        renderTopbarUser();
      });
    }

    // Determine initial page
    if (NR.AuthState && NR.AuthState.isAuthenticated()) {
      currentPage = 'dashboard';
    } else {
      currentPage = 'landing';
    }

    // Setup navigation
    setupNavigation();

    // Setup topbar
    setupTopbar();

    // Setup incident modal
    setupIncidentModal();

    // Setup location panel
    setupLocationPanel();

    // Setup sidebar toggle
    setupSidebarToggle();

    // Render initial page
    navigateTo(currentPage);

    console.log('Nagar Rakshak initialized successfully.');
  }

  function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.dataset.page;
        if (page && page !== currentPage) {
          navigateTo(page);
        }
      });
    });
  }

  function navigateTo(page) {
    if (!NR.Pages[page]) return;

    // Route Protection Gate
    const isPublicPage = page === 'landing' || page === 'login';
    const isAuthed = NR.AuthState && NR.AuthState.isAuthenticated();

    if (!isPublicPage && !isAuthed) {
      NR.Utils.showToast('🔒 Clearance required. Please sign in with Police Authority credentials.', 'warning');
      navigateTo('login');
      return;
    }

    currentPage = page;

    // Toggle public full-screen mode on body
    document.body.classList.toggle('in-public-mode', isPublicPage);

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    // Update topbar title
    const titleEl = document.getElementById('topbarTitle');
    if (titleEl) titleEl.textContent = PAGE_TITLES[page] || page;

    // Close location panel if open
    closeLocationPanel();

    // Update user display in topbar
    renderTopbarUser();

    renderCurrentPage();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCurrentPage() {
    const container = document.getElementById('pageContent');
    if (!container) return;

    const pageModule = NR.Pages[currentPage];
    if (!pageModule) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">⚠️</div><div class="empty-state-title">Page not found</div></div>';
      return;
    }

    container.innerHTML = pageModule.render();
    if (pageModule.afterRender) {
      pageModule.afterRender();
    }
    bind3DTiltEffects();
  }

  function renderTopbarUser() {
    const area = document.getElementById('topbarUserArea');
    if (!area) return;

    const user = NR.AuthState ? NR.AuthState.getCurrentUser() : null;
    if (!user) {
      area.innerHTML = '';
      return;
    }

    area.innerHTML = `
      <div class="topbar-user-pill">
        <div class="user-avatar-badge" style="background: ${user.avatarColor || '#00f0ff'}">
          ${user.name.charAt(0)}
        </div>
        <div class="user-meta-wrap">
          <span class="user-name-str">${user.name}</span>
          <span class="user-badge-str">${user.badge} • ${user.rank.split(' ')[0]}</span>
        </div>
        <button class="btn btn-ghost btn-sm btn-logout" id="btnLogout" title="Logout & Return to Public Portal">
          Logout
        </button>
      </div>
    `;

    const btn = document.getElementById('btnLogout');
    if (btn) {
      btn.addEventListener('click', () => {
        if (NR.Audio) NR.Audio.playClick();
        NR.AuthState.logout();
        NR.Utils.showToast('Logged out of Police Command Console.', 'info');
        navigateTo('landing');
      });
    }
  }

  function bind3DTiltEffects() {
    const cards = document.querySelectorAll('.metric-card, .recommendation-card, .location-detail-card, .city-risk-banner, .tilt-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
        card.style.setProperty('--gx', `${(x / rect.width) * 100}%`);
        card.style.setProperty('--gy', `${(y / rect.height) * 100}%`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  function setupTopbar() {
    // Clock
    function updateClock() {
      const el = document.getElementById('topbarTime');
      if (el) {
        const now = new Date();
        el.textContent = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
          now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      }
    }
    updateClock();
    setInterval(updateClock, 1000);

    // Simulate incident button in topbar
    const btn = document.getElementById('btnSimulateIncident');
    if (btn) {
      btn.addEventListener('click', () => openIncidentModal());
    }
  }

  function setupSidebarToggle() {
    const btn = document.getElementById('sidebarToggle');
    const layout = document.getElementById('appLayout');
    if (btn && layout) {
      btn.addEventListener('click', () => {
        layout.classList.toggle('sidebar-collapsed');
      });
    }
  }

  // ==================
  // INCIDENT MODAL
  // ==================
  let selectedIncidentType = 'ACCIDENT';

  function setupIncidentModal() {
    const modal = document.getElementById('incidentModal');
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('modalCancel');
    const confirmBtn = document.getElementById('modalConfirm');
    const typeGrid = document.getElementById('incidentTypeGrid');
    const locationSelect = document.getElementById('incidentLocation');

    if (closeBtn) closeBtn.addEventListener('click', closeIncidentModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeIncidentModal);
    if (modal) modal.addEventListener('click', (e) => {
      if (e.target === modal) closeIncidentModal();
    });

    // Type selection
    if (typeGrid) {
      typeGrid.querySelectorAll('.incident-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          typeGrid.querySelectorAll('.incident-type-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          selectedIncidentType = btn.dataset.type;
        });
      });
    }

    // Confirm button
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        const locId = locationSelect ? locationSelect.value : null;
        if (!locId) {
          NR.Utils.showToast('Please select a location.', 'warning');
          return;
        }
        NR.AppState.dispatch('SIMULATE_INCIDENT', {
          locationId: locId,
          incidentType: selectedIncidentType
        });
        if (NR.Audio) NR.Audio.playAlert();
        const state = NR.AppState.getState();
        const loc = state.locations.find(l => l.id === locId);
        NR.Utils.showToast(`⚡ Incident simulated at ${loc ? loc.name : locId}! Risk recalculating...`, 'danger');
        closeIncidentModal();
      });
    }
  }

  function openIncidentModal() {
    if (NR.Audio) NR.Audio.playClick();
    const modal = document.getElementById('incidentModal');
    const locationSelect = document.getElementById('incidentLocation');

    // Populate location dropdown
    if (locationSelect) {
      const state = NR.AppState.getState();
      locationSelect.innerHTML = state.locations.map(l =>
        `<option value="${l.id}">${l.name} (${l.area})</option>`
      ).join('');
    }

    if (modal) modal.style.display = 'flex';
  }

  function closeIncidentModal() {
    const modal = document.getElementById('incidentModal');
    if (modal) modal.style.display = 'none';
  }

  // ==================
  // LOCATION PANEL
  // ==================
  function setupLocationPanel() {
    const closeBtn = document.getElementById('lpClose');
    if (closeBtn) closeBtn.addEventListener('click', closeLocationPanel);
  }

  function showLocationPanel(locationId) {
    const panel = document.getElementById('locationPanel');
    const nameEl = document.getElementById('lpName');
    const contentEl = document.getElementById('lpContent');
    if (!panel || !contentEl) return;

    const state = NR.AppState.getState();
    const loc = state.locations.find(l => l.id === locationId);
    if (!loc) return;

    const rd = loc.riskData || { riskScore: 0, riskLevel: 'LOW', factors: [], explanation: 'No data' };
    const coverage = NR.Utils.coverageStatus(loc.id, state.officers);
    const assignedOfficers = state.officers.filter(o => o.currentLocationId === loc.id && o.status === 'DEPLOYED');

    if (nameEl) nameEl.textContent = loc.name;

    contentEl.innerHTML = `
      <div class="lp-section">
        <div class="lp-section-title">Risk Assessment</div>
        <div class="flex items-center justify-between mb-md">
          ${NR.Components.riskScoreDisplay(rd.riskScore, rd.riskLevel)}
          <div>
            ${NR.Components.coverageBadge(coverage)}
            <div class="text-xs text-muted mt-sm">${loc.area} • ${loc.roadType.replace(/_/g, ' ')}</div>
          </div>
        </div>
      </div>

      <div class="lp-section">
        <div class="lp-section-title">AI Explanation</div>
        <div class="lp-explanation">
          <p>${rd.explanation}</p>
        </div>
      </div>

      <div class="lp-section">
        <div class="lp-section-title">Risk Factor Breakdown</div>
        ${NR.Components.riskFactorBars(rd.factors)}
      </div>

      <div class="lp-section">
        <div class="lp-section-title">Assigned Personnel (${assignedOfficers.length})</div>
        ${assignedOfficers.length === 0
          ? '<p class="text-muted text-sm">No officers currently assigned to this location.</p>'
          : assignedOfficers.map(o => `
            <div class="flex items-center justify-between p-sm bg-elevated rounded-sm mb-sm">
              <div>
                <div class="font-semibold text-sm">${o.name}</div>
                <div class="text-xs text-muted">${o.rank} • ${o.badge}</div>
              </div>
              <span class="coverage-badge coverage-covered">ON SITE</span>
            </div>
          `).join('')
        }
      </div>

      <div class="lp-section">
        <div class="lp-section-title">Quick Actions</div>
        <div class="flex gap-sm">
          <button class="btn btn-danger btn-sm" id="lpSimIncidentBtn" data-loc-id="${loc.id}">
            ⚡ Trigger Incident Here
          </button>
          <button class="btn btn-primary btn-sm" id="lpViewOnMapBtn" data-loc-id="${loc.id}">
            🗺️ View on Heatmap
          </button>
        </div>
      </div>
    `;

    // Bind panel buttons
    const simBtn = document.getElementById('lpSimIncidentBtn');
    if (simBtn) {
      simBtn.addEventListener('click', () => {
        closeLocationPanel();
        const locSelect = document.getElementById('incidentLocation');
        if (locSelect) locSelect.value = loc.id;
        openIncidentModal();
      });
    }

    const mapBtn = document.getElementById('lpViewOnMapBtn');
    if (mapBtn) {
      mapBtn.addEventListener('click', () => {
        closeLocationPanel();
        navigateTo('heatmap');
        setTimeout(() => {
          if (NR.MapManager) NR.MapManager.focusLocation(loc.latitude, loc.longitude, 16);
        }, 300);
      });
    }

    panel.style.display = 'block';
  }

  function closeLocationPanel() {
    const panel = document.getElementById('locationPanel');
    if (panel) panel.style.display = 'none';
  }

  return {
    init,
    navigateTo,
    showLocationPanel,
    closeLocationPanel,
    openIncidentModal,
    closeIncidentModal
  };
})();

// Bootstrap application on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  NR.App.init();
});
