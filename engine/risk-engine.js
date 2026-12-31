window.NR = window.NR || {};

const RISK_WEIGHTS = {
  congestion: 0.20,
  accidentHistory: 0.15,
  violationRate: 0.12,
  averageSpeed: 0.08,
  illegalParking: 0.06,
  roadObstruction: 0.08,
  weatherImpact: 0.07,
  roadwork: 0.05,
  eventImpact: 0.04,
  activeIncident: 0.15
};

window.NR.RiskEngine = {
  WEIGHTS: RISK_WEIGHTS,

  calculateRisk: function(location, assignedOfficersCount) {
    let rawScore = 0;
    const factors = [];

    // Calculate contribution for each dynamic factor (fallback to 0 if not present)
    for (const [key, weight] of Object.entries(RISK_WEIGHTS)) {
      const val = location.dynamicFactors && location.dynamicFactors[key] !== undefined ? location.dynamicFactors[key] : 0;
      const contribution = val * weight * 100;
      rawScore += contribution;

      factors.push({
        name: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        value: val,
        weight: weight,
        contribution: contribution,
        level: val >= 0.7 ? 'HIGH' : (val >= 0.4 ? 'MEDIUM' : 'LOW')
      });
    }

    // Blend base risk (40%) with dynamic situational factors (60%)
    const baseRisk = location.baseRisk || 50;
    const blendedScore = (baseRisk * 0.40) + (rawScore * 0.60);

    // Sort factors by contribution
    factors.sort((a, b) => b.contribution - a.contribution);

    let finalScore = Math.min(Math.max(Math.round(blendedScore), 0), 100);

    // Coverage modifiers
    const isUnmanned = assignedOfficersCount === 0;
    const isUnderCovered = finalScore >= 70 && assignedOfficersCount === 1;

    if (isUnmanned && finalScore >= 40) {
      finalScore = Math.min(finalScore + 10, 100);
    }
    if (isUnderCovered) {
      finalScore = Math.min(finalScore + 5, 100);
    }

    let riskLevel = 'LOW';
    if (finalScore >= 70) riskLevel = 'HIGH';
    else if (finalScore >= 40) riskLevel = 'MEDIUM';

    const topContributors = factors.slice(0, 2).map(f => f.name);

    let explanation = `This location shows ${riskLevel.toLowerCase()} risk (Score: ${finalScore}). `;
    explanation += `The primary contributors are ${topContributors[0]} (${factors[0].value.toFixed(2)}) and ${topContributors[1]} (${factors[1].value.toFixed(2)}). `;
    
    if (isUnmanned && finalScore >= 40) {
      explanation += `Being completely unmanned has elevated its threat level by +10 points. `;
    } else if (isUnderCovered) {
      explanation += `Insufficient police coverage for a high-risk area added a +5 point penalty. `;
    }

    return {
      riskScore: finalScore,
      riskLevel: riskLevel,
      factors: factors,
      explanation: explanation,
      topContributors: topContributors,
      timestamp: Date.now()
    };
  }
};
