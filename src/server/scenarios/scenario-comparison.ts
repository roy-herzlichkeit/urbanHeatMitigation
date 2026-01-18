/**
 * Scenario Comparison Engine
 * 
 * Compare multiple simulation runs, compute deltas, rank interventions,
 * and identify diminishing returns.
 */

import type { SimulationOutput } from '../types/simulation-core';
import type { ScenarioDefinition, InterventionParameters } from './scenario-engine';

// ============================================================================
// COMPARISON TYPES
// ============================================================================

/**
 * Result of a single scenario simulation
 */
export interface ScenarioResult {
  readonly scenario: ScenarioDefinition;
  readonly simulation: SimulationOutput;
}

/**
 * Delta between two scenarios
 */
export interface ScenarioDelta {
  /** Base scenario (reference) */
  readonly baseScenario: string;
  
  /** Compared scenario */
  readonly comparedScenario: string;
  
  /** Temperature difference (negative = cooler) */
  readonly temperatureDeltaCelsius: number;
  
  /** Percentage improvement over baseline */
  readonly improvementPercent: number;
  
  /** Cost difference per hectare (if available) */
  readonly costDeltaPerHectare: {
    readonly low: number;
    readonly high: number;
    readonly currency: string;
  };
  
  /** Time to effect difference (years) */
  readonly timelineDeltaYears: number;
  
  /** Intervention parameter differences */
  readonly interventionDeltas: Record<keyof InterventionParameters, number>;
}

/**
 * Intervention effectiveness ranking
 */
export interface InterventionRanking {
  /** Intervention type */
  readonly intervention: keyof InterventionParameters;
  
  /** Human-readable name */
  readonly name: string;
  
  /** Cooling effect per 1% increase (°C) */
  readonly coolingPerPercent: number;
  
  /** Estimated cost per °C cooling */
  readonly costPerDegreeCooling: number;
  
  /** Time to effect (years) */
  readonly yearsToEffect: number;
  
  /** Overall effectiveness score (0-100) */
  readonly effectivenessScore: number;
  
  /** Co-benefits rating */
  readonly coBenefitsRating: 'high' | 'medium' | 'low';
  
  /** Explanation */
  readonly explanation: string;
}

/**
 * Diminishing returns analysis
 */
export interface DiminishingReturnsAnalysis {
  /** Intervention type */
  readonly intervention: keyof InterventionParameters;
  
  /** Current level (%) */
  readonly currentLevel: number;
  
  /** Cooling at current level */
  readonly coolingAtCurrentLevel: number;
  
  /** Marginal cooling for next 5% increase */
  readonly marginalCoolingNext5Percent: number;
  
  /** Point at which returns diminish significantly (%) */
  readonly diminishingReturnsThreshold: number;
  
  /** Is currently in diminishing returns zone? */
  readonly inDiminishingReturnsZone: boolean;
  
  /** Recommendation */
  readonly recommendation: string;
}

/**
 * Complete scenario comparison result
 */
export interface ScenarioComparisonResult {
  /** Timestamp of comparison */
  readonly timestamp: Date;
  
  /** Scenarios compared */
  readonly scenarios: ReadonlyArray<{
    readonly name: string;
    readonly id: string;
    readonly totalCooling: number;
  }>;
  
  /** Pairwise deltas (each scenario vs baseline) */
  readonly deltas: ReadonlyArray<ScenarioDelta>;
  
  /** Intervention rankings */
  readonly interventionRankings: ReadonlyArray<InterventionRanking>;
  
  /** Diminishing returns analysis */
  readonly diminishingReturns: ReadonlyArray<DiminishingReturnsAnalysis>;
  
  /** Summary statistics */
  readonly summary: ComparisonSummary;
  
  /** Recommendations for decision-makers */
  readonly recommendations: ReadonlyArray<string>;
}

/**
 * Summary statistics
 */
export interface ComparisonSummary {
  /** Most effective scenario */
  readonly mostEffectiveScenario: string;
  
  /** Most cost-effective scenario */
  readonly mostCostEffectiveScenario: string;
  
  /** Fastest to implement scenario */
  readonly fastestScenario: string;
  
  /** Maximum cooling achievable (°C) */
  readonly maxCoolingCelsius: number;
  
  /** Minimum cooling (baseline) */
  readonly minCoolingCelsius: number;
  
  /** Average cooling across scenarios */
  readonly avgCoolingCelsius: number;
  
  /** Total cost range for most effective */
  readonly costRangeForMaxCooling: {
    readonly low: number;
    readonly high: number;
    readonly currency: string;
  };
}

// ============================================================================
// EMPIRICAL COEFFICIENTS FOR COMPARISON
// ============================================================================

/**
 * Cooling effectiveness per 1% increase
 * 
 * EXTENSION POINT: Adjust these based on local calibration
 */
const COOLING_COEFFICIENTS: Record<keyof InterventionParameters, number> = {
  treeCanopyIncreasePercent: 0.045,      // °C per 1% (Bowler et al. 2010)
  coolSurfaceIncreasePercent: 0.033,     // °C per 1% (Santamouris 2014)
  greenSpaceIncreasePercent: 0.038,      // °C per 1% (parks effect)
  greenRoofAdoptionPercent: 0.025,       // °C per 1% (building-scale)
  coolPavementPercent: 0.028,            // °C per 1% (ground-level albedo)
  blueInfrastructurePercent: 0.055,      // °C per 1% (evaporative cooling)
};

/**
 * Cost per 1% increase (INR per hectare, mid-range)
 */
const COST_PER_PERCENT: Record<keyof InterventionParameters, number> = {
  treeCanopyIncreasePercent: 50000,
  coolSurfaceIncreasePercent: 20000,
  greenSpaceIncreasePercent: 80000,
  greenRoofAdoptionPercent: 35000,
  coolPavementPercent: 25000,
  blueInfrastructurePercent: 100000,
};

/**
 * Years to full effectiveness
 */
const YEARS_TO_EFFECT: Record<keyof InterventionParameters, number> = {
  treeCanopyIncreasePercent: 15,
  coolSurfaceIncreasePercent: 2,
  greenSpaceIncreasePercent: 10,
  greenRoofAdoptionPercent: 3,
  coolPavementPercent: 2,
  blueInfrastructurePercent: 5,
};

/**
 * Co-benefits rating
 */
const CO_BENEFITS: Record<keyof InterventionParameters, 'high' | 'medium' | 'low'> = {
  treeCanopyIncreasePercent: 'high',
  coolSurfaceIncreasePercent: 'low',
  greenSpaceIncreasePercent: 'high',
  greenRoofAdoptionPercent: 'medium',
  coolPavementPercent: 'low',
  blueInfrastructurePercent: 'high',
};

/**
 * Human-readable names
 */
const INTERVENTION_NAMES: Record<keyof InterventionParameters, string> = {
  treeCanopyIncreasePercent: 'Tree Canopy Expansion',
  coolSurfaceIncreasePercent: 'Cool/Reflective Surfaces',
  greenSpaceIncreasePercent: 'Green Space/Parks',
  greenRoofAdoptionPercent: 'Green Roof Adoption',
  coolPavementPercent: 'Cool Pavement',
  blueInfrastructurePercent: 'Blue Infrastructure (Water)',
};

// ============================================================================
// COMPARISON FUNCTIONS
// ============================================================================

/**
 * Compare multiple scenario results
 */
export function compareScenarios(
  results: ReadonlyArray<ScenarioResult>,
  baselineScenarioId: string = 'business_as_usual'
): ScenarioComparisonResult {
  // Find baseline
  const baseline = results.find(r => r.scenario.id === baselineScenarioId) ?? results[0];
  
  // Calculate deltas against baseline
  const deltas = results
    .filter(r => r.scenario.id !== baselineScenarioId)
    .map(r => calculateDelta(baseline, r));
  
  // Rank interventions
  const interventionRankings = rankInterventions();
  
  // Analyze diminishing returns for the most aggressive scenario
  const mostAggressive = [...results].sort(
    (a, b) => a.simulation.temperatureDeltaCelsius - b.simulation.temperatureDeltaCelsius
  )[0];
  
  const diminishingReturns = analyzeDiminishingReturns(mostAggressive.scenario.interventions);
  
  // Generate summary
  const summary = generateSummary(results, deltas);
  
  // Generate recommendations
  const recommendations = generateRecommendations(results, deltas, diminishingReturns);
  
  return {
    timestamp: new Date(),
    scenarios: results.map(r => ({
      name: r.scenario.name,
      id: r.scenario.id,
      totalCooling: Math.abs(r.simulation.temperatureDeltaCelsius),
    })),
    deltas,
    interventionRankings,
    diminishingReturns,
    summary,
    recommendations,
  };
}

/**
 * Calculate delta between two scenarios
 */
function calculateDelta(
  baseline: ScenarioResult,
  compared: ScenarioResult
): ScenarioDelta {
  const tempDelta = compared.simulation.temperatureDeltaCelsius - 
                    baseline.simulation.temperatureDeltaCelsius;
  
  const baselineTemp = Math.abs(baseline.simulation.temperatureDeltaCelsius);
  const improvementPercent = baselineTemp > 0 
    ? (Math.abs(tempDelta) / baselineTemp) * 100
    : Math.abs(tempDelta) * 100;
  
  const interventionDeltas: Record<keyof InterventionParameters, number> = {
    treeCanopyIncreasePercent: 
      compared.scenario.interventions.treeCanopyIncreasePercent - 
      baseline.scenario.interventions.treeCanopyIncreasePercent,
    coolSurfaceIncreasePercent:
      compared.scenario.interventions.coolSurfaceIncreasePercent -
      baseline.scenario.interventions.coolSurfaceIncreasePercent,
    greenSpaceIncreasePercent:
      compared.scenario.interventions.greenSpaceIncreasePercent -
      baseline.scenario.interventions.greenSpaceIncreasePercent,
    greenRoofAdoptionPercent:
      compared.scenario.interventions.greenRoofAdoptionPercent -
      baseline.scenario.interventions.greenRoofAdoptionPercent,
    coolPavementPercent:
      compared.scenario.interventions.coolPavementPercent -
      baseline.scenario.interventions.coolPavementPercent,
    blueInfrastructurePercent:
      compared.scenario.interventions.blueInfrastructurePercent -
      baseline.scenario.interventions.blueInfrastructurePercent,
  };
  
  return {
    baseScenario: baseline.scenario.name,
    comparedScenario: compared.scenario.name,
    temperatureDeltaCelsius: tempDelta,
    improvementPercent,
    costDeltaPerHectare: {
      low: compared.scenario.costEstimate.lowPerHectare - baseline.scenario.costEstimate.lowPerHectare,
      high: compared.scenario.costEstimate.highPerHectare - baseline.scenario.costEstimate.highPerHectare,
      currency: 'INR',
    },
    timelineDeltaYears: 
      compared.scenario.timeline.yearsToFullEffect - baseline.scenario.timeline.yearsToFullEffect,
    interventionDeltas,
  };
}

/**
 * Rank interventions by effectiveness
 */
function rankInterventions(): ReadonlyArray<InterventionRanking> {
  const interventionKeys = Object.keys(COOLING_COEFFICIENTS) as Array<keyof InterventionParameters>;
  
  const rankings = interventionKeys.map(intervention => {
    const coolingPerPercent = COOLING_COEFFICIENTS[intervention];
    const costPerPercent = COST_PER_PERCENT[intervention];
    const costPerDegreeCooling = coolingPerPercent > 0 ? costPerPercent / coolingPerPercent : Infinity;
    const yearsToEffect = YEARS_TO_EFFECT[intervention];
    const coBenefits = CO_BENEFITS[intervention];
    
    // Calculate effectiveness score (normalized 0-100)
    // Higher cooling, lower cost, faster implementation, more co-benefits = better
    const coolingScore = coolingPerPercent / 0.055 * 30; // Max is blue infra at 0.055
    const costScore = (1 - costPerPercent / 100000) * 25; // Lower cost = higher score
    const timeScore = (1 - yearsToEffect / 15) * 25; // Faster = higher score
    const coBenefitScore = coBenefits === 'high' ? 20 : coBenefits === 'medium' ? 10 : 0;
    
    const effectivenessScore = Math.min(100, Math.max(0, 
      coolingScore + costScore + timeScore + coBenefitScore
    ));
    
    return {
      intervention,
      name: INTERVENTION_NAMES[intervention],
      coolingPerPercent,
      costPerDegreeCooling: Math.round(costPerDegreeCooling),
      yearsToEffect,
      effectivenessScore: Math.round(effectivenessScore),
      coBenefitsRating: coBenefits,
      explanation: generateInterventionExplanation(intervention, effectivenessScore),
    };
  });
  
  // Sort by effectiveness score descending
  return rankings.sort((a, b) => b.effectivenessScore - a.effectivenessScore);
}

/**
 * Generate explanation for intervention ranking
 */
function generateInterventionExplanation(
  intervention: keyof InterventionParameters,
  score: number
): string {
  const explanations: Record<keyof InterventionParameters, string> = {
    treeCanopyIncreasePercent: 
      'Trees provide excellent cooling through shading and evapotranspiration, with major co-benefits for air quality, stormwater, and livability. Long implementation time is the main drawback.',
    coolSurfaceIncreasePercent:
      'Cool surfaces provide immediate, cost-effective cooling but lack the co-benefits of green approaches. Best for quick wins and areas with limited space.',
    greenSpaceIncreasePercent:
      'Parks and green spaces offer substantial cooling with significant co-benefits for recreation and biodiversity. Requires available land.',
    greenRoofAdoptionPercent:
      'Green roofs cool buildings directly and reduce stormwater runoff. Moderate cost and effectiveness, but limited to suitable building stock.',
    coolPavementPercent:
      'Cool pavements reduce ground-level heat and are relatively inexpensive. Limited co-benefits compared to green alternatives.',
    blueInfrastructurePercent:
      'Water features provide the highest per-unit cooling through evaporation but are expensive to build and maintain. Best in areas with water availability.',
  };
  
  return explanations[intervention];
}

/**
 * Analyze diminishing returns for interventions
 */
function analyzeDiminishingReturns(
  interventions: InterventionParameters
): ReadonlyArray<DiminishingReturnsAnalysis> {
  const interventionKeys = Object.keys(interventions) as Array<keyof InterventionParameters>;
  
  return interventionKeys.map(intervention => {
    const currentLevel = interventions[intervention];
    const baseCoefficient = COOLING_COEFFICIENTS[intervention];
    
    // Model diminishing returns with a logistic decay
    // Effectiveness drops after ~40% coverage for most interventions
    const diminishingThreshold = intervention.includes('tree') ? 35 : 40;
    
    const coolingAtCurrent = calculateCoolingWithDiminishing(currentLevel, baseCoefficient, diminishingThreshold);
    const coolingAtNext = calculateCoolingWithDiminishing(currentLevel + 5, baseCoefficient, diminishingThreshold);
    const marginalCooling = coolingAtNext - coolingAtCurrent;
    
    const inDiminishingZone = currentLevel > diminishingThreshold;
    
    return {
      intervention,
      currentLevel,
      coolingAtCurrentLevel: Math.round(coolingAtCurrent * 1000) / 1000,
      marginalCoolingNext5Percent: Math.round(marginalCooling * 1000) / 1000,
      diminishingReturnsThreshold: diminishingThreshold,
      inDiminishingReturnsZone: inDiminishingZone,
      recommendation: inDiminishingZone
        ? `Consider shifting investment to other interventions. ${INTERVENTION_NAMES[intervention]} is past optimal levels.`
        : `${INTERVENTION_NAMES[intervention]} still provides good marginal returns. Additional investment is worthwhile.`,
    };
  });
}

/**
 * Calculate cooling with diminishing returns model
 */
function calculateCoolingWithDiminishing(
  level: number,
  baseCoefficient: number,
  threshold: number
): number {
  if (level <= threshold) {
    return level * baseCoefficient;
  }
  
  // Linear up to threshold, then logarithmic decay
  const linearPortion = threshold * baseCoefficient;
  const excessLevel = level - threshold;
  const diminishedPortion = baseCoefficient * Math.log(1 + excessLevel) * 0.5;
  
  return linearPortion + diminishedPortion;
}

/**
 * Generate comparison summary
 */
function generateSummary(
  results: ReadonlyArray<ScenarioResult>,
  deltas: ReadonlyArray<ScenarioDelta>
): ComparisonSummary {
  const sortedByCooling = [...results].sort(
    (a, b) => a.simulation.temperatureDeltaCelsius - b.simulation.temperatureDeltaCelsius
  );
  
  const sortedByCostEffectiveness = [...results].sort((a, b) => {
    const costA = a.scenario.costEstimate.lowPerHectare + a.scenario.costEstimate.highPerHectare;
    const costB = b.scenario.costEstimate.lowPerHectare + b.scenario.costEstimate.highPerHectare;
    const coolingA = Math.abs(a.simulation.temperatureDeltaCelsius);
    const coolingB = Math.abs(b.simulation.temperatureDeltaCelsius);
    return (costA / coolingA) - (costB / coolingB);
  });
  
  const sortedByTime = [...results].sort(
    (a, b) => a.scenario.timeline.yearsToFullEffect - b.scenario.timeline.yearsToFullEffect
  );
  
  const coolings = results.map(r => Math.abs(r.simulation.temperatureDeltaCelsius));
  
  return {
    mostEffectiveScenario: sortedByCooling[0].scenario.name,
    mostCostEffectiveScenario: sortedByCostEffectiveness[0].scenario.name,
    fastestScenario: sortedByTime[0].scenario.name,
    maxCoolingCelsius: Math.max(...coolings),
    minCoolingCelsius: Math.min(...coolings),
    avgCoolingCelsius: coolings.reduce((a, b) => a + b, 0) / coolings.length,
    costRangeForMaxCooling: {
      low: sortedByCooling[0].scenario.costEstimate.lowPerHectare,
      high: sortedByCooling[0].scenario.costEstimate.highPerHectare,
      currency: 'INR',
    },
  };
}

/**
 * Generate recommendations based on comparison
 */
function generateRecommendations(
  results: ReadonlyArray<ScenarioResult>,
  deltas: ReadonlyArray<ScenarioDelta>,
  diminishingReturns: ReadonlyArray<DiminishingReturnsAnalysis>
): ReadonlyArray<string> {
  const recommendations: string[] = [];
  
  // Find scenarios with best value
  const sortedByValue = [...results].sort((a, b) => {
    const valueA = Math.abs(a.simulation.temperatureDeltaCelsius) / 
      (a.scenario.costEstimate.highPerHectare || 1);
    const valueB = Math.abs(b.simulation.temperatureDeltaCelsius) / 
      (b.scenario.costEstimate.highPerHectare || 1);
    return valueB - valueA;
  });
  
  recommendations.push(
    `For best value, consider "${sortedByValue[0].scenario.name}" which provides ${Math.abs(sortedByValue[0].simulation.temperatureDeltaCelsius).toFixed(1)}°C cooling.`
  );
  
  // Check for diminishing returns
  const inDiminishing = diminishingReturns.filter(d => d.inDiminishingReturnsZone);
  if (inDiminishing.length > 0) {
    recommendations.push(
      `Diminishing returns detected for: ${inDiminishing.map(d => INTERVENTION_NAMES[d.intervention]).join(', ')}. Consider diversifying interventions.`
    );
  }
  
  // Check for quick wins
  const quickWins = results.filter(
    r => r.scenario.timeline.yearsToFullEffect <= 5 && 
         Math.abs(r.simulation.temperatureDeltaCelsius) > 0.5
  );
  if (quickWins.length > 0) {
    recommendations.push(
      `Quick wins available: "${quickWins[0].scenario.name}" achieves results within 5 years.`
    );
  }
  
  // Suggest combination
  const greenScenario = results.find(r => r.scenario.id === 'green_expansion');
  const coolScenario = results.find(r => r.scenario.id === 'cool_surface_policy');
  if (greenScenario && coolScenario) {
    recommendations.push(
      'Consider combining green and cool surface approaches for synergistic cooling effects (typically 10-15% bonus).'
    );
  }
  
  return recommendations;
}

/**
 * Quick comparison of two scenarios
 */
export function quickCompare(
  scenario1: ScenarioResult,
  scenario2: ScenarioResult
): ScenarioDelta {
  return calculateDelta(scenario1, scenario2);
}
