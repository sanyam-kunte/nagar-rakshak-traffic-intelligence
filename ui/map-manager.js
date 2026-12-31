window.NR = window.NR || {};

NR.MapManager = (function() {
  let map = null;
  let markers = [];
  let heatLayer = null;
  let markerLayer = null;
  let incidentLayer = null;
  let coverageLayer = null;
  let layerStates = { risk: true, incidents: true, coverage: true, heat: true };

  const NAGPUR_CENTER = [21.1458, 79.0882];
  const DEFAULT_ZOOM = 13;

  function init(containerId) {
    if (map) {
      map.remove();
      map = null;
    }

    const container = document.getElementById(containerId);
    if (!container) return null;

    map = L.map(containerId, {
      center: NAGPUR_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
      attributionControl: true
    });

    // Dark tile layer (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    markerLayer = L.layerGroup().addTo(map);
    incidentLayer = L.layerGroup().addTo(map);
    coverageLayer = L.layerGroup().addTo(map);

    return map;
  }

  function updateMarkers(locations, officers, onMarkerClick) {
    if (!map || !markerLayer) return;
    markerLayer.clearLayers();
    markers = [];

    locations.forEach(loc => {
      const rd = loc.riskData || { riskScore: 0, riskLevel: 'LOW' };
      const color = NR.Utils.riskColor(rd.riskLevel);
      const coverage = NR.Utils.coverageStatus(loc.id, officers);
      const markerBg = rd.riskLevel === 'HIGH' ? '#dc2626' : rd.riskLevel === 'MEDIUM' ? '#d97706' : '#16a34a';
      const isHigh = rd.riskLevel === 'HIGH';
      const size = isHigh ? 32 : (rd.riskLevel === 'MEDIUM' ? 28 : 24);

      const icon = L.divIcon({
        className: 'custom-marker-wrapper',
        html: `
          <div class="map-marker-node" style="position:relative; width:${size}px; height:${size}px; display:flex; align-items:center; justify-content:center; cursor:pointer;">
            <div style="
              width: 100%; height: 100%;
              background: ${markerBg};
              border: 2px solid #ffffff;
              border-radius: 50%;
              box-shadow: 0 2px 6px rgba(0,0,0,0.6);
              display: flex; align-items: center; justify-content: center;
              font-family: 'JetBrains Mono', monospace;
              font-size: ${size <= 24 ? '10px' : '11px'};
              font-weight: 700;
              color: #ffffff;
            ">${rd.riskScore}</div>
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });

      const marker = L.marker([loc.latitude, loc.longitude], { icon })
        .bindTooltip(`
          <div style="font-family:'Plus Jakarta Sans',sans-serif; padding:4px 6px;">
            <div style="font-weight:700; font-size:13px; color:#f8fafc; margin-bottom:2px;">${loc.name}</div>
            <div style="display:flex; align-items:center; gap:6px; font-size:11px; margin-bottom:2px;">
              <span style="font-weight:700; color:${color}">RISK ${rd.riskScore}/100 [${rd.riskLevel}]</span>
              <span style="color:#94a3b8">• ${coverage.label}</span>
            </div>
            <div style="font-size:10px; color:#94a3b8;">${loc.area} • Click to inspect</div>
          </div>
        `, {
          className: 'map-tooltip',
          direction: 'top',
          offset: [0, -size / 2]
        });

      if (onMarkerClick) {
        marker.on('click', () => onMarkerClick(loc.id));
      }

      marker.addTo(markerLayer);
      markers.push({ marker, locationId: loc.id });
    });
  }

  function updateHeatmap(locations) {
    if (!map) return;
    if (heatLayer) {
      map.removeLayer(heatLayer);
    }

    const heatData = locations.map(loc => {
      const score = loc.riskData ? loc.riskData.riskScore : 0;
      return [loc.latitude, loc.longitude, score / 100];
    });

    heatLayer = L.heatLayer(heatData, {
      radius: 35,
      blur: 25,
      maxZoom: 17,
      max: 1.0,
      gradient: { 0.0: '#059669', 0.35: '#059669', 0.6: '#d97706', 0.8: '#f97316', 0.92: '#e11d48', 1.0: '#be123c' }
    });

    if (layerStates.heat) {
      heatLayer.addTo(map);
    }
  }

  function updateIncidentMarkers(incidents, locations) {
    if (!map || !incidentLayer) return;
    incidentLayer.clearLayers();

    incidents.filter(i => i.status === 'ACTIVE').forEach(inc => {
      const loc = locations.find(l => l.id === inc.locationId);
      if (!loc) return;

      const icon = L.divIcon({
        className: 'incident-marker',
        html: `<div class="map-incident-marker" style="
          font-size: 24px;
          animation: pulse-marker 1.5s infinite;
          filter: drop-shadow(0 0 8px ${inc.color});
        ">${inc.icon}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      L.marker([loc.latitude, loc.longitude], { icon })
        .bindTooltip(`<b>⚠️ ${inc.typeName}</b><br>${loc.name}<br>Severity: ${(inc.severity * 100).toFixed(0)}%`, {
          className: 'map-tooltip incident-tooltip',
          direction: 'top',
          offset: [0, -20]
        })
        .addTo(incidentLayer);
    });
  }

  function toggleLayer(layerName) {
    layerStates[layerName] = !layerStates[layerName];
    const layerMap = {
      risk: markerLayer,
      incidents: incidentLayer,
      coverage: coverageLayer,
      heat: heatLayer
    };
    const layer = layerMap[layerName];
    if (!layer || !map) return layerStates[layerName];
    
    if (layerStates[layerName]) {
      layer.addTo(map);
    } else {
      map.removeLayer(layer);
    }
    return layerStates[layerName];
  }

  function focusLocation(lat, lng, zoom) {
    if (map) map.flyTo([lat, lng], zoom || 15, { duration: 1 });
  }

  function invalidateSize() {
    if (map) setTimeout(() => map.invalidateSize(), 100);
  }

  function getLayerStates() {
    return { ...layerStates };
  }

  return { init, updateMarkers, updateHeatmap, updateIncidentMarkers, toggleLayer, focusLocation, invalidateSize, getLayerStates };
})();
