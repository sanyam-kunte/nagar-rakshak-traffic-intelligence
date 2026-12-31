window.NR = window.NR || {};

function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

window.NR.DeploymentEngine = {
  generateRecommendations: function(locations, officers) {
    const locMap = {};
    locations.forEach(l => locMap[l.id] = { ...l, assignedOfficers: [] });
    
    const availableOfficers = [];
    const deployedOfficers = [];

    officers.forEach(o => {
      if (o.status === 'OFF_DUTY') return;
      if (o.status === 'AVAILABLE') {
        availableOfficers.push(o);
      } else if (o.status === 'DEPLOYED' && o.currentLocationId && locMap[o.currentLocationId]) {
        locMap[o.currentLocationId].assignedOfficers.push(o);
        deployedOfficers.push(o);
      }
    });

    const recommendations = [];
    
    // Sort locations by risk score descending
    const sortedLocations = Object.values(locMap).sort((a, b) => (b.riskData?.riskScore || 0) - (a.riskData?.riskScore || 0));

    let recIdCounter = 1;
    
    // Process high risk locations
    for (const loc of sortedLocations) {
      if (!loc.riskData) continue;
      const score = loc.riskData.riskScore;
      if (score < 65) break; // Look at HIGH and ELEVATED risk locations needing coverage

      const assignedCount = loc.assignedOfficers.length;
      const isUnmanned = assignedCount === 0;
      const isUnderCovered = assignedCount === 1;

      if (isUnmanned || isUnderCovered) {
        // Find best officer
        let bestOfficer = null;
        let fromLocId = null;
        let fromLocName = null;
        let bestDistance = Infinity;

        // 1. Prefer AVAILABLE officers
        if (availableOfficers.length > 0) {
          bestOfficer = availableOfficers.shift();
        } else {
          // 2. Prefer officers at lowest risk locations (< 65)
          let candidateIndex = -1;
          let lowestCandidateRisk = 65;
          for (let i = 0; i < deployedOfficers.length; i++) {
            const off = deployedOfficers[i];
            const offLoc = locMap[off.currentLocationId];
            if (offLoc && offLoc.riskData && offLoc.assignedOfficers.length > 0) {
              const candScore = offLoc.riskData.riskScore;
              if (candScore < lowestCandidateRisk) {
                const dist = calculateHaversineDistance(loc.latitude, loc.longitude, offLoc.latitude, offLoc.longitude);
                if (candScore < lowestCandidateRisk - 10 || (candScore <= lowestCandidateRisk && dist < bestDistance)) {
                  lowestCandidateRisk = candScore;
                  bestDistance = dist;
                  bestOfficer = off;
                  candidateIndex = i;
                  fromLocId = offLoc.id;
                  fromLocName = offLoc.name;
                }
              }
            }
          }
          if (candidateIndex !== -1) {
            deployedOfficers.splice(candidateIndex, 1);
            locMap[fromLocId].assignedOfficers = locMap[fromLocId].assignedOfficers.filter(o => o.id !== bestOfficer.id);
          }
        }

        if (bestOfficer) {
          const type = fromLocId ? 'REDEPLOY' : 'DEPLOY';
          const prior = isUnmanned ? 'URGENT' : 'HIGH';
          
          let reason = `${loc.name} risk is critically high (${score}). Currently ${isUnmanned ? 'unmanned' : 'under-covered'}. `;
          if (fromLocId) {
            reason += `Officer ${bestOfficer.name} is at low-risk ${fromLocName} and can be redeployed.`;
          } else {
            reason += `Deploying available officer ${bestOfficer.name}.`;
          }

          recommendations.push({
            id: `rec_${String(recIdCounter++).padStart(3, '0')}`,
            priority: prior,
            type: type,
            officerId: bestOfficer.id,
            officerName: bestOfficer.name,
            fromLocationId: fromLocId,
            fromLocationName: fromLocName,
            toLocationId: loc.id,
            toLocationName: loc.name,
            reason: reason,
            riskBefore: { score: score, coveragePercent: 0 },
            riskAfter: { score: Math.max(score - 15, 0), coveragePercent: 100 },
            status: 'PENDING',
            timestamp: Date.now()
          });
          
          loc.assignedOfficers.push(bestOfficer);
        }
      }
    }

    // Coverage Analysis
    let highRiskCount = 0;
    let coveredHighRisk = 0;
    let uncoveredHighRisk = 0;
    let totalAssigned = 0;

    Object.values(locMap).forEach(loc => {
      const isHigh = (loc.riskData?.riskScore || 0) >= 70;
      const count = loc.assignedOfficers.length;
      totalAssigned += count;
      if (isHigh) {
        highRiskCount++;
        if (count >= 2) coveredHighRisk++;
        else uncoveredHighRisk++;
      }
    });

    const totalLocations = sortedLocations.length;
    const coveragePercent = highRiskCount > 0 ? Math.round((coveredHighRisk / highRiskCount) * 100) : 100;

    return {
      recommendations,
      coverageAnalysis: {
        totalLocations,
        highRiskCount,
        coveredHighRisk,
        uncoveredHighRisk,
        coveragePercent,
        officersDeployed: totalAssigned,
        officersAvailable: availableOfficers.length
      }
    };
  }
};
