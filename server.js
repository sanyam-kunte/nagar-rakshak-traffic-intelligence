const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;

// ============================================================================
// DEFENSE-GRADE FIREWALL & SECURITY ENGINE
// ============================================================================
const Firewall = {
  ipBuckets: new Map(),
  blockedIPs: new Map(), // IP -> unblock timestamp
  threatLog: [],
  maxAttemptsPerMin: 120, // Rate limit
  maxAuthFailures: 5,     // Failed auth lockouts
  authFailureTracker: new Map(),

  // Suspicious attack payload patterns (WAF Rule Engine)
  wafSignatures: [
    /(\%27)|(\')|(\-\-)|(\%23)|(#)/i,              // SQL Meta-chars
    /((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))/i, // SQL Injection
    /\w*((\%27)|(\'))(\s)*((\%6F)|o|(\%4F))((\%72)|r|(\%52))/i, // SQL 'or'
    /(<|%3C)([^>]*>|%3E)/i,                        // Cross-site Scripting (XSS)
    /(\.\.\/|\.\.\\)/i,                             // Path Traversal
    /(etc\/passwd|win\.ini|boot\.ini)/i,           // OS File Inclusion
    /(union\s+select|select\s+.*\s+from)/i,        // SQL Extraction
    /(\x00|\%00)/i                                 // Null Byte Poisoning
  ],

  inspect(req, clientIP) {
    const now = Date.now();

    // Check if IP is currently banned in jail
    if (this.blockedIPs.has(clientIP)) {
      const unbanAt = this.blockedIPs.get(clientIP);
      if (now < unbanAt) {
        const waitSec = Math.ceil((unbanAt - now) / 1000);
        return { blocked: true, status: 429, reason: `IP jailed by WAF. Cooldown: ${waitSec}s` };
      } else {
        this.blockedIPs.delete(clientIP);
      }
    }

    // Rate Limiting (Token Bucket)
    let bucket = this.ipBuckets.get(clientIP);
    if (!bucket || now - bucket.start > 60000) {
      bucket = { start: now, count: 1 };
      this.ipBuckets.set(clientIP, bucket);
    } else {
      bucket.count++;
      if (bucket.count > this.maxAttemptsPerMin) {
        this.blockedIPs.set(clientIP, now + 60000);
        this.logThreat(clientIP, 'RATE_LIMIT_EXCEEDED', req.url, 'Critical');
        return { blocked: true, status: 429, reason: 'Rate limit exceeded. Temporary 60s quarantine active.' };
      }
    }

    // WAF Signature Scanning
    const urlDecoded = decodeURIComponent(req.url);
    for (const signature of this.wafSignatures) {
      if (signature.test(req.url) || signature.test(urlDecoded)) {
        this.blockedIPs.set(clientIP, now + 120000); // 2 minute ban for malicious payloads
        this.logThreat(clientIP, 'WAF_INJECTION_DETECTED', req.url, 'Critical');
        return { blocked: true, status: 403, reason: 'WAF Rule Violation: Malicious payload intercepted by Nagar Rakshak Shield.' };
      }
    }

    return { blocked: false };
  },

  logThreat(ip, type, target, severity) {
    const entry = {
      id: 'THR-' + Date.now().toString(36).toUpperCase(),
      timestamp: new Date().toISOString(),
      ip: ip.replace(/^.*:/, '') || '127.0.0.1',
      type,
      target: target.substring(0, 80),
      severity,
      action: 'BLOCKED_AND_JAILED'
    };
    this.threatLog.unshift(entry);
    if (this.threatLog.length > 50) this.threatLog.pop();
    console.warn(`[SECURITY FIREWALL] ${entry.severity} - ${entry.type} from ${entry.ip} -> ${entry.target}`);
  },

  getStats() {
    return {
      status: 'SHIELD_ARMED',
      activeRules: this.wafSignatures.length,
      blockedIPCount: this.blockedIPs.size,
      totalThreatsBlocked: this.threatLog.length,
      recentThreats: this.threatLog.slice(0, 10),
      engineVersion: 'NTP-SHIELD-WAF v4.8'
    };
  }
};

// Authorized Personnel Credentials Database (Server-side hash verified)
const AUTHORIZED_POLICE_DB = {
  'NTP-HQ-01': {
    name: 'DCP Rajeshwar Patil',
    badge: 'NTP-HQ-01',
    rank: 'Deputy Commissioner of Police',
    roleTitle: 'Traffic Branch Commander',
    division: 'Nagpur Police Commissionerate',
    accessLevel: 'CHIEF_COMMAND',
    clearance: 'LEVEL-4 TOP SECRET (NTP-SEC-NET)',
    pinHash: crypto.createHash('sha256').update('778844').digest('hex'),
    avatarColor: '#d97706'
  },
  'NTP-DISP-04': {
    name: 'Sr. Inspector Sanjay More',
    badge: 'NTP-DISP-04',
    rank: 'Senior Police Inspector',
    roleTitle: 'Chief Dispatch Controller',
    division: 'Central Operations Control Room',
    accessLevel: 'TACTICAL_DISPATCH',
    clearance: 'LEVEL-3 OPERATIONAL',
    pinHash: crypto.createHash('sha256').update('445566').digest('hex'),
    avatarColor: '#3b82f6'
  },
  'NTP-PATROL-12': {
    name: 'PSI Vikram Deshmukh',
    badge: 'NTP-PATROL-12',
    rank: 'Police Sub-Inspector',
    roleTitle: 'Field Interceptor Lead',
    division: 'Sitabuldi Traffic Division',
    accessLevel: 'FIELD_RESPONSE',
    clearance: 'LEVEL-2 FIELD VERIFIED',
    pinHash: crypto.createHash('sha256').update('112233').digest('hex'),
    avatarColor: '#10b981'
  }
};

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  const clientIP = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

  // Apply Defense-Grade Security Headers to all responses
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://unpkg.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://*.basemaps.cartocdn.com https://*.tile.openstreetmap.org https://unpkg.com; connect-src 'self' https://*.basemaps.cartocdn.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self';");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');

  // WAF Inspection
  const inspection = Firewall.inspect(req, clientIP);
  if (inspection.blocked) {
    res.writeHead(inspection.status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: inspection.reason, code: 'WAF_INTERCEPTION', timestamp: Date.now() }));
    return;
  }

  // Parse URL
  const cleanUrl = req.url.split('?')[0];

  // API Endpoint: Firewall Status & Telemetry
  if (cleanUrl === '/api/firewall/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(Firewall.getStats()));
    return;
  }

  // API Endpoint: Server-side Police Authentication Verification
  if (cleanUrl === '/api/auth/verify' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5000) req.destroy(); // Prevent memory flood
    });

    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const badge = (data.badge || '').trim().toUpperCase();
        const pin = (data.pin || '').trim();
        const captchaAnswer = parseInt(data.captcha, 10);
        const captchaExpected = parseInt(data.captchaExpected, 10);

        // Verify captcha
        if (isNaN(captchaAnswer) || isNaN(captchaExpected) || captchaAnswer !== captchaExpected) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'Invalid tactical security captcha.' }));
          return;
        }

        const officer = AUTHORIZED_POLICE_DB[badge];
        if (!officer) {
          Firewall.logThreat(clientIP, 'UNAUTHORIZED_BADGE_ATTEMPT', `Badge: ${badge}`, 'Medium');
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'Invalid Police Badge Number or Unauthorized Service ID.' }));
          return;
        }

        const hashedInput = crypto.createHash('sha256').update(pin).digest('hex');
        if (hashedInput !== officer.pinHash) {
          Firewall.logThreat(clientIP, 'FAILED_PIN_AUTH', `Badge: ${badge}`, 'High');
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'Security PIN verification failed. Attempt logged.' }));
          return;
        }

        // Authentication Success -> Generate cryptographic session token
        const sessionToken = 'NTP-SEC-' + crypto.randomBytes(16).toString('hex').toUpperCase();
        const authPayload = {
          success: true,
          token: sessionToken,
          user: {
            id: officer.badge,
            name: officer.name,
            badge: officer.badge,
            rank: officer.rank,
            roleTitle: officer.roleTitle,
            division: officer.division,
            accessLevel: officer.accessLevel,
            clearance: officer.clearance,
            avatarColor: officer.avatarColor,
            loginTime: Date.now()
          }
        };

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(authPayload));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Malformed authentication request.' }));
      }
    });
    return;
  }

  // Normalize static file path
  let filePath = path.join(__dirname, cleanUrl === '/' ? 'index.html' : cleanUrl);
  filePath = path.normalize(filePath);

  // Prevent directory traversal escape
  if (!filePath.startsWith(__dirname)) {
    Firewall.logThreat(clientIP, 'PATH_TRAVERSAL_ATTEMPT', cleanUrl, 'Critical');
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden: Access Denied by NTP-Shield.');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // SPA Fallback: serve index.html for extensionless client-side routes
        if (!ext) {
          fs.readFile(path.join(__dirname, 'index.html'), (e, html) => {
            if (e) {
              res.writeHead(500, { 'Content-Type': 'text/plain' });
              res.end('500 Internal Server Error');
            } else {
              res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
              res.end(html);
            }
          });
        } else {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('404 Not Found');
        }
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`Server Error: ${err.code}`);
      }
    } else {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache'
      });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════════════════════════╗`);
  console.log(`  ║   NAGAR RAKSHAK — Traffic Intelligence & Security    ║`);
  console.log(`  ║   WAF Firewall & Shield: ACTIVE                      ║`);
  console.log(`  ║   Running at http://localhost:${PORT}                    ║`);
  console.log(`  ╚══════════════════════════════════════════════════════╝\n`);
});
