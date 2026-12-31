# 🛡️ Nagar Rakshak — AI Traffic Risk & Police Deployment Intelligence

**Nagar Rakshak** is an AI-based **Traffic Risk Heatmap** and **Police Deployment Decision Support System** built for **Nagpur City**. It transforms multi-factor urban traffic indicators across 25 real Nagpur corridors into explainable risk scores (`0–100`), interactive geospatial heatmaps, and Haversine-optimized officer redeployment recommendations — while preserving strict **human-in-the-loop** commander approval.

> **Disclaimer:** This prototype uses public, anonymised, and simulated operational data (police personnel, live incidents, and traffic/weather telemetry are simulated for demonstration and evaluation purposes). AI provides decision support only; all deployments require authorized human confirmation.

---

## ✨ Key Capabilities

### 1. Public Intelligence Portal & Police Authority Gateway
- **Public Portal (`/`):** Showcases the Nagpur 25-junction grid, Static vs. Dynamic AI Deployment comparison, live operational ticker, and ethics/privacy governance commitments.
- **Police Authority Login (`NTP-Shield WAF v4.8`):** Protected command console featuring server-side SHA-256 PIN verification (`/api/auth/verify`), tactical math captcha, cryptographic session tokens (`NTP-SEC-*`), and client-side lockout after 3 failed attempts.
- **Built-in Web Application Firewall (`server.js`):** Token-bucket rate limiting (120 req/min with 60s quarantine), WAF signature detection (SQLi, XSS, path traversal, OS file inclusion, null-byte poisoning), strict CSP/security headers, and live telemetry at `/api/firewall/status`.

### 2. Explainable 10-Factor AI Risk Engine (`engine/risk-engine.js`)
Every corridor is scored continuously from `0` to `100` by blending static corridor `baseRisk` (**40%**) with 10 weighted dynamic situational factors (**60%**), plus coverage gap modifiers (`+10` if unmanned with risk ≥ 40, `+5` if high-risk ≥ 70 with only 1 officer):

| Factor | Weight | Description |
| :--- | :---: | :--- |
| Congestion | `20%` | Real-time corridor traffic density |
| Accident History | `15%` | Historical collision proneness |
| Active Incident | `15%` | Live simulated incidents at the junction |
| Violation Rate | `12%` | Traffic rule infraction index |
| Average Speed | `8%` | Flow slowdown indicator |
| Road Obstruction | `8%` | Blockages and lane closures |
| Weather Impact | `7%` | Rain and visibility penalties |
| Illegal Parking | `6%` | Encroachment / curb blockage |
| Roadwork | `5%` | Ongoing civic/infrastructure works |
| Event Impact | `4%` | Public gatherings & processions |

Each score produces a natural-language explanation highlighting the top two contributing factors and any staffing penalty.

### 3. Haversine-Optimized Police Deployment (`engine/deployment-engine.js`)
- Identifies high and elevated-risk corridors (`score ≥ 65`) that are **UNMANNED** (`0` officers) or **UNDER-COVERED** (`1` officer).
- Prioritizes dispatching **AVAILABLE** reserve officers first; when reserves are depleted, recommends redeploying officers from low-risk junctions (`score < 65`) ranked by Haversine distance (`km`).
- Displays before/after projected risk and coverage deltas with **Accept & Deploy** / **Reject** controls.

### 4. Interactive GIS Heatmap & Live Incident Simulator
- **Geospatial Heatmap (`ui/map-manager.js`):** Built with Leaflet & Leaflet.heat over CartoDB Dark Matter / OpenStreetMap tiles across 25 mapped Nagpur coordinates (Sitabuldi Junction, Variety Square, Dharampeth, Medical Square, Zero Mile, Wardha Road, Kamptee Road, Itwari, and more).
- **Layer Toggles & Slide-in Inspector:** Toggle Heatmap, Risk Markers, Incidents, and Police Coverage layers, or click any junction to inspect factor breakdowns and assigned personnel.
- **Incident Simulator (`engine/incident-simulator.js`):** Trigger 6 incident types (`Road Accident`, `Congestion Spike`, `Road Obstruction`, `Illegal Parking Surge`, `Public Event`, `Heavy Rain`) at any junction to watch risk scores, map markers, and deployment recommendations recalculate in real time.

### 5. Analytics & Data Governance
- **Chart.js Dashboards (`ui/pages/analytics.js`):** Risk Distribution doughnut, Top 10 Risk Corridors bar chart, 10-Factor Risk Radar, and Police Coverage overview.
- **Data Classification Standard (`ui/pages/datasources.js`):** Explicitly tags every feed as `LIVE`, `OFFICIAL`, `HISTORICAL`, `SIMULATED`, or `DERIVED`.

---

## 🏗️ Architecture & Project Structure

```mermaid
flowchart LR
    U[Commander / Citizen Browser] --> S[server.js<br/>Node HTTP + NTP-Shield WAF]
    S --> API["/api/auth/verify & /api/firewall/status"]
    S --> UI[Frontend SPA<br/>index.html + app.js + ui/]
    UI --> ST[State Layer<br/>AppState & AuthState]
    ST --> RE[Risk Engine<br/>10-Factor Scoring]
    ST --> DE[Deployment Engine<br/>Haversine Optimization]
    ST --> IS[Incident Simulator<br/>6 Event Types]
    DATA[Nagpur 25 Locations &<br/>15 Simulated Officers] --> ST
```

```text
Nagar Rakshak/
├── assets/
│   └── images/                  # Command center & digital twin concept visuals
├── data/
│   ├── nagpur-locations.js      # 25 Nagpur corridors with coordinates, road types & base risk
│   └── officers.js              # 15 simulated police personnel across Nagpur divisions
├── engine/
│   ├── risk-engine.js           # 10-factor weighted risk scorer & natural-language explainer
│   ├── deployment-engine.js     # Haversine distance-based deployment recommendation engine
│   └── incident-simulator.js    # 6-type live incident injection & resolution engine
├── state/
│   ├── app-state.js             # Centralized pub/sub state store & action dispatcher
│   └── auth-state.js            # Session, lockout, and API/local auth handler
├── ui/
│   ├── pages/
│   │   ├── landing.js           # Public Intelligence Portal
│   │   ├── login.js             # Police Authority Gateway with tactical captcha
│   │   ├── dashboard.js         # Command Center KPIs & priority queues
│   │   ├── heatmap.js           # Interactive GIS Risk Heatmap view
│   │   ├── locations.js         # Filterable 25-corridor matrix
│   │   ├── deployment.js        # Current vs. AI Recommended coverage & roster
│   │   ├── incidents.js         # Active & resolved incident monitor
│   │   ├── analytics.js         # Chart.js intelligence visualizations
│   │   └── datasources.js       # Data feed status & privacy/ethics governance
│   ├── components.js            # Reusable UI cards, badges, and factor bars
│   ├── map-manager.js           # Leaflet & Leaflet.heat layer manager
│   └── utils.js                 # Formatting, toasts, icons & Web Audio synthesizer
├── app.js                       # SPA router, 3D tilt effects, modal & panel controllers
├── index.html                   # App shell & CDN imports (Leaflet, Leaflet.heat, Chart.js)
├── server.js                    # Zero-dependency Node.js server + NTP-Shield WAF
├── styles.css                   # Operations center dark theme design system
├── .env.example                 # Optional environment variable template
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+ recommended; uses only built-in `http`, `fs`, `path`, and `crypto` modules — no `npm install` required)
- Internet access in the browser for CDN assets (Google Fonts, Leaflet, Leaflet.heat, Chart.js, and CartoDB/OpenStreetMap map tiles)

### Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/sanyam-kunte/nagar-rakshak-traffic-intelligence.git
   cd nagar-rakshak-traffic-intelligence
   ```

2. **(Optional) Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   > By default, the server listens on port `3000` (`PORT` env var) and uses OpenStreetMap/CartoDB tiles with simulated traffic/weather feeds.

3. **Start the server**
   ```bash
   node server.js
   ```

4. **Open in browser**
   Visit [http://localhost:3000](http://localhost:3000)

---

## 🔐 Demo Police Authority Credentials

To enter the **Police Command Console** from the Public Portal (`Police Authority Login`), use any of the demo evaluator accounts built into the Authorized Clearance Directory:

| Officer | Role | Badge ID | Passcode / PIN |
| :--- | :--- | :--- | :--- |
| **DCP Rajeshwar Patil** | Traffic Branch Commander | `NTP-HQ-01` | `778844` |
| **Sr. Inspector Sanjay More** | Chief Dispatch Controller | `NTP-DISP-04` | `445566` |
| **PSI Vikram Deshmukh** | Field Interceptor Lead | `NTP-PATROL-12` | `112233` |

*(Solve the quick tactical math captcha on the login screen to authenticate.)*

---

## 🛠️ Tech Stack

- **Backend & Security:** Node.js (`http`, `fs`, `path`, `crypto`), custom `NTP-Shield` WAF & rate limiter
- **Frontend:** HTML5, CSS3, Modular Vanilla JavaScript (`window.NR`), Web Audio API
- **Geospatial & Charts:** [Leaflet](https://leafletjs.com/) `1.9.4`, [Leaflet.heat](https://github.com/Leaflet/Leaflet.heat) `0.2.0`, [CartoDB](https://carto.com/) / [OpenStreetMap](https://www.openstreetmap.org/), [Chart.js](https://www.chartjs.org/) `4.4.0`

---

## 📜 Privacy & Ethical AI Principles
- **No Surveillance Intrusion:** Risk scoring uses aggregated corridor indicators rather than CCTV facial recognition or citizen tracking.
- **Human-in-the-Loop Control:** All AI redeployment suggestions remain advisory until explicitly accepted by an authorized commander.
- **Transparent Data Lineage:** Every dataset is labeled by provenance (`LIVE`, `OFFICIAL`, `HISTORICAL`, `SIMULATED`, or `DERIVED`).
