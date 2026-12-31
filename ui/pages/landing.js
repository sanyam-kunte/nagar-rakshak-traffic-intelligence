window.NR = window.NR || {};
window.NR.Pages = window.NR.Pages || {};

NR.Pages.landing = (function() {
  function render() {
    return `
      <div class="landing-container">
        <!-- Top Public Navigation -->
        <header class="landing-header">
          <div class="landing-brand">
            <div class="logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div class="landing-brand-text">
              <span class="brand-name">NAGAR RAKSHAK</span>
              <span class="brand-sub">नागपूर शहर वाहतूक पोलिस • AI Decision Support</span>
            </div>
          </div>
          
          <nav class="landing-nav-links">
            <a href="#features" class="landing-nav-link">Intelligence Engine</a>
            <a href="#nagpur-grid" class="landing-nav-link">Nagpur Grid (25 Hubs)</a>
            <a href="#problem-solution" class="landing-nav-link">Dynamic vs Static</a>
            <a href="#governance" class="landing-nav-link">Ethics & Privacy</a>
          </nav>

          <div class="landing-header-cta">
            <button class="btn btn-primary btn-sm btn-landing-login" id="btnLandingLogin">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
              Police Authority Login
            </button>
          </div>
        </header>

        <!-- HERO SECTION (3D Realistic with Command Center Backdrop) -->
        <section class="landing-hero">
          <div class="hero-backdrop" style="background-image: url('assets/images/hero_command_center.jpg');">
            <div class="hero-scrim"></div>
          </div>

          <div class="hero-content-wrapper">
            <div class="hero-left">
              <div class="hero-badge">
                <span class="pulse-beacon"></span>
                OFFICIAL NAGPUR TRAFFIC POLICE AI PROTOTYPE
              </div>
              <h1 class="hero-headline">
                Where should police personnel deploy <span class="text-cyan-glow">right now?</span>
              </h1>
              <p class="hero-subheading">
                <strong>Nagar Rakshak</strong> transforms complex multi-factor urban data into an explainable <strong>Traffic Risk Heatmap</strong> and dynamic <strong>Police Redeployment Decision Support</strong> for Nagpur City commanders.
              </p>

              <div class="hero-stats-row">
                <div class="hero-stat-pill">
                  <span class="stat-num">25</span>
                  <span class="stat-lbl">Real Nagpur Junctions</span>
                </div>
                <div class="hero-stat-pill">
                  <span class="stat-num">10-Factor</span>
                  <span class="stat-lbl">Weighted AI Engine</span>
                </div>
                <div class="hero-stat-pill">
                  <span class="stat-num">Dynamic</span>
                  <span class="stat-lbl">Haversine Redeployment</span>
                </div>
              </div>

              <div class="hero-actions">
                <button class="btn btn-primary btn-lg btn-3d" id="btnHeroEnterPortal">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  Enter Police Command Console
                </button>
                <a href="#nagpur-grid" class="btn btn-ghost btn-lg btn-3d" id="btnHeroExploreGrid">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polygon points="12 8 8 12 12 16 16 12 12 8"/></svg>
                  Explore 25-Junction Matrix
                </a>
              </div>

              <div class="hero-disclaimer">
                🔒 Protected by NTP-Shield WAF & Multi-Factor Police Authentication. Restricted to authorized Nagpur City personnel.
              </div>
            </div>

            <!-- Hero Right: 3D Holographic Digital Twin Card -->
            <div class="hero-right">
              <div class="hero-3d-visual tilt-card">
                <div class="visual-header">
                  <span class="visual-tag">NAGPUR URBAN DIGITAL TWIN [LIVE GIS]</span>
                  <span class="visual-fps">60 FPS • DEFCON-3</span>
                </div>
                <div class="visual-img-wrap">
                  <img src="assets/images/city_twin_heatmap.jpg" alt="Nagpur 3D Digital Twin Heatmap" class="visual-img" />
                  <div class="visual-overlay-badge">
                    <span class="badge-dot" style="background:#ff2a5f"></span>
                    Sitabuldi & Medical Sq Alert: Recalculating...
                  </div>
                </div>
                <div class="visual-footer">
                  <div class="visual-meta-item">
                    <span class="meta-k">Coverage Efficiency</span>
                    <span class="meta-v text-emerald">+34.8% (AI Optimized)</span>
                  </div>
                  <div class="visual-meta-item">
                    <span class="meta-k">Mean Incident ETA</span>
                    <span class="meta-v text-cyan">4.2 min</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- LIVE TICKER BAR -->
        <div class="landing-ticker">
          <div class="ticker-inner">
            <span class="ticker-item"><span class="ticker-dot"></span> SITABULDI JUNCTION: RISK 88 [HIGH] — 2 PATROLS ASSIGNED</span>
            <span class="ticker-item"><span class="ticker-dot"></span> VARIETY SQUARE: CONGESTION PEAK DETECTED (0.89)</span>
            <span class="ticker-item"><span class="ticker-dot"></span> MEDICAL SQUARE: ACCIDENT RISK MITIGATED AFTER REDEPLOYMENT</span>
            <span class="ticker-item"><span class="ticker-dot"></span> ZERO MILE TO RAM NAGAR: PATROL CORRIDOR SYNCHRONIZED</span>
          </div>
        </div>

        <!-- PROBLEM VS SOLUTION (Why Nagpur Needs This) -->
        <section class="landing-section" id="problem-solution">
          <div class="section-header-center">
            <span class="section-kicker">OPERATIONAL PARADIGM SHIFT</span>
            <h2 class="section-title">Static Band-Aids vs. Dynamic AI Risk Allocation</h2>
            <p class="section-subtitle">Why traditional fixed-point police deployments fail during rapid urban surges in Nagpur</p>
          </div>

          <div class="problem-solution-grid">
            <div class="comparison-card card-problem tilt-card">
              <div class="comp-header">
                <span class="comp-icon" style="color: #ff2a5f;">✕</span>
                <span class="comp-title">Traditional Police Deployment</span>
              </div>
              <ul class="comp-list">
                <li><strong>Fixed Rosters:</strong> Officers stationed at the same junction regardless of weather, road obstructions, or sudden gridlock.</li>
                <li><strong>Blind Gaps:</strong> High-risk intersections left unmanned while low-risk junctions have surplus officers.</li>
                <li><strong>Subjective Decisions:</strong> Redeployments driven by delayed citizen calls rather than predictive multi-factor indicators.</li>
                <li><strong>No Explainability:</strong> Commanders lack clear causal reasoning for why personnel should be repositioned.</li>
              </ul>
            </div>

            <div class="comparison-card card-solution tilt-card">
              <div class="comp-header">
                <span class="comp-icon" style="color: #00f59b;">✓</span>
                <span class="comp-title">Nagar Rakshak AI Decision Support</span>
              </div>
              <ul class="comp-list">
                <li><strong>10-Factor Real-Time Scoring:</strong> Congestion (20%), accident history (15%), weather, violations, and active incidents.</li>
                <li><strong>Automatic Coverage Gap Alerts:</strong> Flags unmanned high-risk hotspots instantly with priority ranking.</li>
                <li><strong>Haversine-Optimized Dispatch:</strong> Recommends nearest available or low-risk officers to minimize travel ETA.</li>
                <li><strong>Clear Natural Language Rationale:</strong> Tells commanders <em>where</em> to deploy, <em>why</em> they are needed, and the projected risk reduction.</li>
              </ul>
            </div>
          </div>
        </section>

        <!-- NIGHT PATROL & INCIDENT RESPONSE SHOWCASE -->
        <section class="landing-section" id="features">
          <div class="patrol-showcase-card tilt-card">
            <div class="showcase-img-col" style="background-image: url('assets/images/night_traffic_patrol.jpg');">
              <div class="showcase-img-scrim"></div>
              <div class="showcase-floating-hud">
                <span class="hud-status">⚡ LIVE SIMULATOR ARMED</span>
                <span class="hud-loc">Sitabuldi Interceptor Unit #04 En Route</span>
              </div>
            </div>
            <div class="showcase-text-col">
              <span class="section-kicker">FIELD COMMAND READY</span>
              <h2 class="showcase-title">Dynamic Incident Injection & Real-Time Recalculation</h2>
              <p class="showcase-desc">
                When sudden accidents, heavy rain, or congestion spikes strike Nagpur, the system dynamically re-scores junction threat levels and generates one-click actionable redeployment recommendations for field officers.
              </p>
              <div class="showcase-features-list">
                <div class="showcase-feature-item">
                  <span class="feat-icon">${NR.Icons.alert}</span>
                  <div>
                    <strong>6 Realistic Incident Types:</strong> Road Accidents, Congestion Spikes, Road Obstructions, Illegal Parking Surges, Public Events, and Heavy Downpours.
                  </div>
                </div>
                <div class="showcase-feature-item">
                  <span class="feat-icon">${NR.Icons.target}</span>
                  <div>
                    <strong>Before vs. After Delta Analytics:</strong> Real-time estimation of casualty risk reduction and coverage percentage gain.
                  </div>
                </div>
                <div class="showcase-feature-item">
                  <span class="feat-icon">${NR.Icons.shield}</span>
                  <div>
                    <strong>Commander Authority Gate:</strong> AI only recommends; authorized officers retain 100% final human approval.
                  </div>
                </div>
              </div>

              <div class="showcase-cta">
                <button class="btn btn-primary btn-landing-login">Launch Police Authority Console →</button>
              </div>
            </div>
          </div>
        </section>

        <!-- 25 NAGPUR CORRIDORS MATRIX -->
        <section class="landing-section" id="nagpur-grid">
          <div class="section-header-center">
            <span class="section-kicker">ACCURATE GEOGRAPHIC COVERAGE</span>
            <h2 class="section-title">25 Official Nagpur Junctions & Key Corridors</h2>
            <p class="section-subtitle">Real geographic coordinates mapped across Central, South, North, East, and West Nagpur</p>
          </div>

          <div class="nagpur-locations-pill-grid">
            <span class="nagpur-pill">📍 Sitabuldi Junction</span>
            <span class="nagpur-pill">📍 Variety Square</span>
            <span class="nagpur-pill">📍 Dharampeth</span>
            <span class="nagpur-pill">📍 Shankar Nagar</span>
            <span class="nagpur-pill">📍 Panchpaoli</span>
            <span class="nagpur-pill">📍 Cotton Market</span>
            <span class="nagpur-pill">📍 Medical Square</span>
            <span class="nagpur-pill">📍 Indora Square</span>
            <span class="nagpur-pill">📍 Gandhibagh</span>
            <span class="nagpur-pill">📍 Sadar</span>
            <span class="nagpur-pill">📍 Zero Mile</span>
            <span class="nagpur-pill">📍 Kamptee Road</span>
            <span class="nagpur-pill">📍 Wardha Road</span>
            <span class="nagpur-pill">📍 Manish Nagar</span>
            <span class="nagpur-pill">📍 Hingna Road</span>
            <span class="nagpur-pill">📍 Besa Square</span>
            <span class="nagpur-pill">📍 Ajni Square</span>
            <span class="nagpur-pill">📍 Ram Nagar</span>
            <span class="nagpur-pill">📍 Gokulpeth</span>
            <span class="nagpur-pill">📍 Itwari</span>
            <span class="nagpur-pill">📍 Lakadganj</span>
            <span class="nagpur-pill">📍 Koradi Road</span>
            <span class="nagpur-pill">📍 Amravati Road</span>
            <span class="nagpur-pill">📍 Wardhaman Nagar</span>
            <span class="nagpur-pill">📍 Empress City</span>
          </div>
        </section>

        <!-- ETHICS & GOVERNANCE -->
        <section class="landing-section" id="governance">
          <div class="governance-card tilt-card">
            <div class="gov-left">
              <span class="section-kicker">COMPLIANCE & ETHICAL AI</span>
              <h2 class="gov-title">Privacy, Security & Data Classification</h2>
              <p class="gov-desc">
                Nagar Rakshak is designed adhering strictly to government data governance norms. Live map infrastructure is powered by OpenStreetMap/CartoDB. Sensitive personnel tracking is strictly marked as simulated decision-support data for evaluation integrity.
              </p>
            </div>
            <div class="gov-right">
              <div class="gov-badge-item">
                <span class="gov-icon">🔒</span>
                <div>
                  <strong>No CCTV Intrusion:</strong> Risk scoring relies on aggregated traffic flow indices rather than facial recognition or citizen surveillance.
                </div>
              </div>
              <div class="gov-badge-item">
                <span class="gov-icon">⚖️</span>
                <div>
                  <strong>Human-in-the-Loop:</strong> All tactical deployment suggestions require affirmative commander approval before dispatch orders are logged.
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- LANDING FOOTER -->
        <footer class="landing-footer">
          <div class="footer-top">
            <div class="footer-col-brand">
              <div class="logo-title">NAGAR RAKSHAK</div>
              <p class="footer-text">
                AI-Based Traffic Risk Heatmap & Police Deployment Decision Support System for Nagpur City. Built for Hackathon Excellence.
              </p>
            </div>
            <div class="footer-col-links">
              <span class="footer-hdr">Authorized Access</span>
              <button class="footer-link-btn btn-landing-login">Police Authority Login Portal →</button>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 Nagar Rakshak • Nagpur Traffic Police Decision Support System.</span>
            <span>Problem Statement B Prototype • Protected by NTP-Shield WAF.</span>
          </div>
        </footer>
      </div>
    `;
  }

  function afterRender() {
    // Bind login buttons
    const loginBtns = document.querySelectorAll('.btn-landing-login, #btnHeroEnterPortal');
    loginBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (NR.Audio) NR.Audio.playClick();
        if (NR.App) NR.App.navigateTo('login');
      });
    });
  }

  return { render, afterRender };
})();
