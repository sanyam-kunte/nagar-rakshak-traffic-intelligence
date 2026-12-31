window.NR = window.NR || {};

NR.AuthState = (function() {
  const AUTHORIZED_ROSTER = {
    'NTP-HQ-01': {
      name: 'DCP Rajeshwar Patil',
      badge: 'NTP-HQ-01',
      pin: '778844',
      rank: 'Deputy Commissioner of Police',
      roleTitle: 'Traffic Branch Commander',
      division: 'Nagpur Police Commissionerate',
      accessLevel: 'CHIEF_COMMAND',
      clearance: 'LEVEL-4 TOP SECRET (NTP-SEC-NET)',
      avatarColor: '#d97706'
    },
    'NTP-DISP-04': {
      name: 'Sr. Inspector Sanjay More',
      badge: 'NTP-DISP-04',
      pin: '445566',
      rank: 'Senior Police Inspector',
      roleTitle: 'Chief Dispatch Controller',
      division: 'Central Operations Control Room',
      accessLevel: 'TACTICAL_DISPATCH',
      clearance: 'LEVEL-3 OPERATIONAL',
      avatarColor: '#3b82f6'
    },
    'NTP-PATROL-12': {
      name: 'PSI Vikram Deshmukh',
      badge: 'NTP-PATROL-12',
      pin: '112233',
      rank: 'Police Sub-Inspector',
      roleTitle: 'Field Interceptor Lead',
      division: 'Sitabuldi Traffic Division',
      accessLevel: 'FIELD_RESPONSE',
      clearance: 'LEVEL-2 FIELD VERIFIED',
      avatarColor: '#10b981'
    }
  };

  let currentUser = null;
  let failedAttempts = 0;
  let lockoutUntil = 0;
  const listeners = [];

  function init() {
    try {
      const stored = sessionStorage.getItem('nr_auth_user');
      if (stored) {
        currentUser = JSON.parse(stored);
      }
    } catch (e) {
      currentUser = null;
    }
  }

  function notify() {
    listeners.forEach(fn => fn(currentUser));
  }

  function subscribe(fn) {
    listeners.push(fn);
    return () => {
      const idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  async function loginWithCredentials(badge, pin, captcha, captchaExpected) {
    const now = Date.now();
    if (now < lockoutUntil) {
      const remainingSec = Math.ceil((lockoutUntil - now) / 1000);
      return { success: false, message: `🔒 Security Lockout Active: Too many failed attempts. Cooldown: ${remainingSec}s` };
    }

    badge = (badge || '').trim().toUpperCase();
    pin = (pin || '').trim();

    // Check captcha
    if (parseInt(captcha, 10) !== parseInt(captchaExpected, 10)) {
      return { success: false, message: '⚠️ Tactical Captcha verification failed.' };
    }

    try {
      // 1. Attempt Server-side WAF & Cryptographic Verification
      const resp = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ badge, pin, captcha, captchaExpected })
      });

      const resData = await resp.json();
      if (resp.ok && resData.success) {
        currentUser = {
          ...resData.user,
          sessionToken: resData.token,
          loginTime: Date.now()
        };
        failedAttempts = 0;
        try {
          sessionStorage.setItem('nr_auth_user', JSON.stringify(currentUser));
        } catch (e) {}
        notify();
        return { success: true, user: currentUser };
      } else {
        failedAttempts++;
        if (failedAttempts >= 3) {
          lockoutUntil = Date.now() + 30000; // 30s lockout
        }
        return { success: false, message: resData.message || 'Authentication rejected by Police Authority Gate.' };
      }
    } catch (err) {
      // Fallback local verification if offline
      const officer = AUTHORIZED_ROSTER[badge];
      if (officer && officer.pin === pin) {
        currentUser = {
          ...officer,
          sessionToken: 'NTP-LOCAL-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
          loginTime: Date.now()
        };
        failedAttempts = 0;
        try {
          sessionStorage.setItem('nr_auth_user', JSON.stringify(currentUser));
        } catch (e) {}
        notify();
        return { success: true, user: currentUser };
      } else {
        failedAttempts++;
        if (failedAttempts >= 3) {
          lockoutUntil = Date.now() + 30000;
        }
        return { success: false, message: 'Invalid Police Badge Number or Passcode.' };
      }
    }
  }

  function logout() {
    currentUser = null;
    try {
      sessionStorage.removeItem('nr_auth_user');
    } catch (e) {}
    notify();
  }

  function isAuthenticated() {
    return !!currentUser;
  }

  function getCurrentUser() {
    return currentUser;
  }

  function getAuthorizedRoster() {
    return AUTHORIZED_ROSTER;
  }

  function isLockedOut() {
    return Date.now() < lockoutUntil;
  }

  function getLockoutSeconds() {
    return Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
  }

  init();

  return {
    isAuthenticated,
    getCurrentUser,
    getAuthorizedRoster,
    loginWithCredentials,
    logout,
    subscribe,
    isLockedOut,
    getLockoutSeconds
  };
})();
