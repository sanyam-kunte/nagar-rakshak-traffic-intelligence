window.NR = window.NR || {};

const INCIDENT_TYPES = {
  ACCIDENT: { name: 'Road Accident', severity: 0.9, icon: '🚨', color: '#ef4444', riskFactors: { activeIncident: 1.0, congestion: 0.95, roadObstruction: 0.85 } },
  CONGESTION_SPIKE: { name: 'Congestion Spike', severity: 0.7, icon: '🚗', color: '#f59e0b', riskFactors: { activeIncident: 0.85, congestion: 1.0, averageSpeed: 0.95 } },
  ROAD_OBSTRUCTION: { name: 'Road Obstruction', severity: 0.6, icon: '🚧', color: '#f97316', riskFactors: { activeIncident: 0.80, roadObstruction: 1.0, congestion: 0.80 } },
  ILLEGAL_PARKING: { name: 'Illegal Parking Surge', severity: 0.5, icon: '🅿️', color: '#8b5cf6', riskFactors: { activeIncident: 0.70, illegalParking: 1.0, congestion: 0.75 } },
  PUBLIC_EVENT: { name: 'Public Event', severity: 0.6, icon: '🎪', color: '#06b6d4', riskFactors: { activeIncident: 0.80, eventImpact: 1.0, congestion: 0.85 } },
  HEAVY_RAIN: { name: 'Heavy Rain', severity: 0.7, icon: '🌧️', color: '#6366f1', riskFactors: { activeIncident: 0.85, weatherImpact: 1.0, accidentHistory: 0.85, congestion: 0.80 } }
};

window.NR.IncidentSimulator = {
  TYPES: INCIDENT_TYPES,
  activeIncidents: [],
  incidentCounter: 1,

  simulateIncident: function(locationId, locationName, incidentTypeKey) {
    const typeDef = INCIDENT_TYPES[incidentTypeKey];
    if (!typeDef) return null;

    const incident = {
      id: `inc_${String(this.incidentCounter++).padStart(3, '0')}`,
      type: incidentTypeKey,
      typeName: typeDef.name,
      locationId: locationId,
      locationName: locationName,
      severity: typeDef.severity,
      icon: typeDef.icon,
      color: typeDef.color,
      timestamp: Date.now(),
      status: 'ACTIVE',
      source: 'SIMULATED',
      riskModifiers: typeDef.riskFactors
    };

    this.activeIncidents.push(incident);
    return incident;
  },

  getActiveIncidents: function() {
    return this.activeIncidents.filter(i => i.status === 'ACTIVE');
  },

  resolveIncident: function(incidentId) {
    const incident = this.activeIncidents.find(i => i.id === incidentId);
    if (incident) {
      incident.status = 'RESOLVED';
      incident.resolvedAt = Date.now();
    }
    return incident;
  }
};
