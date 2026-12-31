window.NR = window.NR || {};
window.NR.Pages = window.NR.Pages || {};

NR.Pages.login = (function() {
  let numA = 0;
  let numB = 0;
  let expectedCaptcha = 0;
  let lockoutInterval = null;

  function generateCaptcha() {
    numA = Math.floor(Math.random() * 20) + 5;
    numB = Math.floor(Math.random() * 15) + 3;
    expectedCaptcha = numA + numB;
  }

  function render() {
    generateCaptcha();

    return `
      <div class="login-page-wrapper">
        <div class="login-backdrop" style="background-image: url('assets/images/hero_command_center.jpg');">
          <div class="login-backdrop-scrim"></div>
        </div>

        <div class="login-modal-box tilt-card">
          <!-- Top Security Banner -->
          <div class="login-waf-banner">
            <div class="waf-status-left">
              <span class="pulse-beacon-waf"></span>
              <span class="waf-label">NTP-SHIELD WAF 4.8 ACTIVE</span>
            </div>
            <div class="waf-status-right">
              <span class="waf-enc">TLS 1.3 • AES-256 GCM</span>
            </div>
          </div>

          <div class="login-header-section">
            <div class="login-crest">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div class="login-header-text">
              <div class="login-org-sub">नागपूर शहर वाहतूक पोलिस • अधिकृत नियंत्रण कक्ष</div>
              <h1 class="login-main-title">POLICE AUTHORITY GATEWAY</h1>
              <div class="login-security-pill">
                <span class="pulse-beacon-sm"></span>
                RESTRICTED LAW ENFORCEMENT PORTAL
              </div>
            </div>
          </div>

          <div class="login-body-section">
            <!-- Lockout Alert Box (hidden by default) -->
            <div id="loginLockoutBox" class="login-lockout-banner" style="display: none;">
              <span class="lockout-icon">🚨</span>
              <div class="lockout-text">
                <strong>TERMINAL TEMPORARILY LOCKED</strong>
                <span id="lockoutTimerMsg">Cooldown active: 30s remaining</span>
              </div>
            </div>

            <!-- Authorized Personnel Directory / Dossier for Evaluators -->
            <div class="authorized-dossier-card">
              <div class="dossier-header">
                <span class="dossier-title">📁 AUTHORIZED CLEARANCE DIRECTORY</span>
                <span class="dossier-tag">OFFICIAL ROSTER</span>
              </div>
              <div class="dossier-grid">
                <div class="dossier-item" data-fill-badge="NTP-HQ-01" data-fill-pin="778844">
                  <div class="dossier-badge" style="color: #d97706;">DCP</div>
                  <div class="dossier-info">
                    <strong>DCP R. Patil</strong> (Chief Commander)
                    <span>Badge: <code>NTP-HQ-01</code> • PIN: <code>778844</code></span>
                  </div>
                  <button type="button" class="btn-dossier-autofill" title="Populate into login form">Use</button>
                </div>

                <div class="dossier-item" data-fill-badge="NTP-DISP-04" data-fill-pin="445566">
                  <div class="dossier-badge" style="color: #3b82f6;">PI</div>
                  <div class="dossier-info">
                    <strong>Sr. PI Sanjay More</strong> (Central Dispatch)
                    <span>Badge: <code>NTP-DISP-04</code> • PIN: <code>445566</code></span>
                  </div>
                  <button type="button" class="btn-dossier-autofill" title="Populate into login form">Use</button>
                </div>

                <div class="dossier-item" data-fill-badge="NTP-PATROL-12" data-fill-pin="112233">
                  <div class="dossier-badge" style="color: #10b981;">PSI</div>
                  <div class="dossier-info">
                    <strong>PSI V. Deshmukh</strong> (Field Response)
                    <span>Badge: <code>NTP-PATROL-12</code> • PIN: <code>112233</code></span>
                  </div>
                  <button type="button" class="btn-dossier-autofill" title="Populate into login form">Use</button>
                </div>
              </div>
            </div>

            <form class="login-form" id="loginForm">
              <div class="form-group">
                <label class="form-label" for="badgeId">Police Badge / Service ID Number</label>
                <div class="input-with-icon">
                  <span class="input-prefix-icon">👮</span>
                  <input type="text" id="badgeId" class="form-input" placeholder="e.g. NTP-HQ-01" value="NTP-HQ-01" required autocomplete="username" />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="badgePin">Security Authorization Passcode / PIN</label>
                <div class="input-with-icon">
                  <span class="input-prefix-icon">🔑</span>
                  <input type="password" id="badgePin" class="form-input" placeholder="••••••••" value="778844" required autocomplete="current-password" />
                </div>
              </div>

              <!-- Tactical Security Captcha -->
              <div class="form-group captcha-group">
                <label class="form-label" for="captchaInput">
                  <span>Tactical Verification Captcha</span>
                  <span class="captcha-math-pill" id="captchaChallenge">Security Math: ${numA} + ${numB} = ?</span>
                </label>
                <div class="captcha-row">
                  <input type="number" id="captchaInput" class="form-input captcha-input" placeholder="Result" required />
                  <button type="button" class="btn btn-ghost btn-sm" id="btnRefreshCaptcha" title="Regenerate security challenge">
                    🔄 Refresh
                  </button>
                </div>
              </div>

              <div class="login-actions">
                <button type="submit" class="btn btn-primary btn-lg btn-block" id="btnSubmitLogin">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  Verify Credentials & Authenticate
                </button>
              </div>
            </form>
          </div>

          <div class="login-footer-section">
            <button type="button" class="btn-link" id="btnReturnToLanding">
              ← Return to Public Landing Page
            </button>
            <div class="login-notice">
              🔒 <strong>GOVERNMENT SECURITY WARNING:</strong> Unauthorized access attempts are actively logged, rate-limited, and reported to the Maharashtra Police Cyber Command.
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function afterRender() {
    const form = document.getElementById('loginForm');
    const badgeInput = document.getElementById('badgeId');
    const pinInput = document.getElementById('badgePin');
    const captchaInput = document.getElementById('captchaInput');
    const refreshCaptchaBtn = document.getElementById('btnRefreshCaptcha');
    const lockoutBox = document.getElementById('loginLockoutBox');
    const lockoutMsg = document.getElementById('lockoutTimerMsg');
    const submitBtn = document.getElementById('btnSubmitLogin');

    function checkLockout() {
      if (NR.AuthState && NR.AuthState.isLockedOut()) {
        const sec = NR.AuthState.getLockoutSeconds();
        if (lockoutBox) lockoutBox.style.display = 'flex';
        if (lockoutMsg) lockoutMsg.textContent = `Cooldown active: ${sec}s remaining before re-attempt allowed.`;
        if (submitBtn) submitBtn.disabled = true;
      } else {
        if (lockoutBox) lockoutBox.style.display = 'none';
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    checkLockout();
    if (lockoutInterval) clearInterval(lockoutInterval);
    lockoutInterval = setInterval(checkLockout, 1000);

    // Auto-fill button bindings from the authorized roster
    document.querySelectorAll('.btn-dossier-autofill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const parent = e.target.closest('.dossier-item');
        if (parent && badgeInput && pinInput) {
          badgeInput.value = parent.dataset.fillBadge;
          pinInput.value = parent.dataset.fillPin;
          if (NR.Audio) NR.Audio.playClick();
          NR.Utils.showToast(`Populated credentials for ${parent.dataset.fillBadge}. Solve captcha to verify.`, 'info');
        }
      });
    });

    // Refresh captcha
    if (refreshCaptchaBtn) {
      refreshCaptchaBtn.addEventListener('click', () => {
        generateCaptcha();
        const el = document.getElementById('captchaChallenge');
        if (el) el.textContent = `Security Math: ${numA} + ${numB} = ?`;
        if (captchaInput) captchaInput.value = '';
        if (NR.Audio) NR.Audio.playClick();
      });
    }

    // Form submission
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (NR.AuthState && NR.AuthState.isLockedOut()) {
          NR.Utils.showToast('Terminal is temporarily locked due to security rate limiting.', 'danger');
          return;
        }

        const badge = badgeInput ? badgeInput.value : '';
        const pin = pinInput ? pinInput.value : '';
        const captchaVal = captchaInput ? captchaInput.value : '';

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '🔒 Verifying Security Clearance...';
        }

        const result = await NR.AuthState.loginWithCredentials(badge, pin, captchaVal, expectedCaptcha);

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Verify Credentials & Authenticate
          `;
        }

        if (result.success) {
          if (NR.Audio) NR.Audio.playDispatch();
          NR.Utils.showToast(`✓ Clearance Granted: ${result.user.rank} ${result.user.name}`, 'success');
          if (NR.App) NR.App.navigateTo('dashboard');
        } else {
          if (NR.Audio) NR.Audio.playAlert();
          NR.Utils.showToast(result.message, 'danger');
          generateCaptcha();
          const el = document.getElementById('captchaChallenge');
          if (el) el.textContent = `Security Math: ${numA} + ${numB} = ?`;
          if (captchaInput) captchaInput.value = '';
          checkLockout();
        }
      });
    }

    // Return button
    const returnBtn = document.getElementById('btnReturnToLanding');
    if (returnBtn) {
      returnBtn.addEventListener('click', () => {
        if (NR.Audio) NR.Audio.playClick();
        if (NR.App) NR.App.navigateTo('landing');
      });
    }
  }

  return { render, afterRender };
})();
