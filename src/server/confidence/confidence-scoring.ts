/**
 * Confidence Scoring Module
 * 
 * Compute confidence bands and levels for simulation outputs based on
 * data completeness, model assumptions, and empirical constant ranges.
 * 
 * ============================================================================
 * DESIGN PHILOSOPHY
 * ============================================================================
 * 
 * Confidence scoring is CRITICAL for policy tools because:
 * 
 * 1. HONEST UNCERTAINTY: We must communicate what we don't know
 * 2. DECISION SUPPORT: Policymakers need to weigh confidence in decisions
 * 3. TRUST BUILDING: Acknowledging uncertainty builds credibility
 * 4. RISK MANAGEMENT: Low confidence may warrant pilot testing first
 */

import type { SimulationOutput, SimulationInput } from '../types/simulation-core';

// ============================================================================
// CONFIDENCE TYPES
// ============================================================================

/**
 * Confidence level for non-technical audiences
 */
export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'very_low';

/**
 * Confidence score breakdown
 */
export interface ConfidenceScore {
  /** Overall confidence level */
  readonly level: ConfidenceLevel;
  
  /** Numeric score (0-100) */
  readonly score: number;
  
  /** Temperature confidence band (±°C) */
  readonly confidenceBand: {
    readonly low: number;
    readonly high: number;
    readonly unit: '°C';
  };
  
  /** Breakdown by factor */
  readonly breakdown: ConfidenceBreakdown;
  
  /** Plain language explanation */
  readonly explanation: ConfidenceExplanation;
  
  /** Recommendations based on confidence */
  readonly recommendations: ReadonlyArray<string>;
}

/**
 * Confidence breakdown by contributing factor
 */
export interface ConfidenceBreakdown {
  /** Data completeness score (0-100) */
  readonly dataCompleteness: {
    readonly score: number;
    readonly factors: ReadonlyArray<DataCompletenessFactor>;
  };
  
  /** Model assumption score (0-100) */
  readonly modelAssumptions: {
    readonly score: number;
    readonly factors: ReadonlyArray<ModelAssumptionFactor>;
  };
  
  /** Empirical constant reliability (0-100) */
  readonly empiricalConstants: {
    readonly score: number;
    readonly factors: ReadonlyArray<EmpiricalConstantFactor>;
  };
  
  /** Local calibration score (0-100) */
  readonly localCalibration: {
    readonly score: number;
    readonly status: 'calibrated' | 'partially_calibrated' | 'uncalibrated';
  };
}

/**
 * Data completeness factor
 */
export interface DataCompletenessFactor {
  readonly name: string;
  readonly available: boolean;
  readonly quality: 'high' | 'medium' | 'low' | 'missing';
  readonly impact: string;
}

/**
 * Model assumption factor
 */
export interface ModelAssumptionFactor {
  readonly assumption: string;
  readonly validity: 'well_established' | 'reasonable' | 'uncertain' | 'questionable';
  readonly sensitivity: 'high' | 'medium' | 'low';
  readonly mitigation: string;
}

/**
 * Empirical constant factor
 */
export interface EmpiricalConstantFactor {
  readonly constant: string;
  readonly value: number;
  readonly range: { low: number; high: number };
  readonly source: string;
  readonly applicability: string;
}

/**
 * Plain language explanation for non-technical users
 */
export interface ConfidenceExplanation {
  /** One-sentence summary */
  readonly summary: string;
  
  /** What this confidence level means */
  readonly whatItMeans: string;
  
  /** Key factors affecting confidence */
  readonly keyFactors: ReadonlyArray<string>;
  
  /** What would improve confidence */
  readonly howToImprove: ReadonlyArray<string>;
  
  /** Analogy for general audience */
  readonly analogy: string;
}

// ============================================================================
// CONFIDENCE INPUT
// ============================================================================

/**
 * Input for confidence calculation
 */
export interface ConfidenceInput {
  /** The simulation input used */
  readonly simulationInput: SimulationInput;
  
  /** The simulation output to score */
  readonly simulationOutput: SimulationOutput;
  
  /** Data availability flags */
  readonly dataAvailability: {
    readonly hasSatelliteThermalData: boolean;
    readonly hasGroundSensorData: boolean;
    readonly hasLandCoverData: boolean;
    readonly hasDemographicData: boolean;
    readonly hasHistoricalData: boolean;
    readonly dataAge: 'current' | 'recent' | 'outdated';
  };
  
  /** Local calibration status */
  readonly calibrationStatus: {
    readonly isLocallyCalibratedModel: boolean;
    readonly validationStudiesAvailable: boolean;
    readonly similarCityStudiesAvailable: boolean;
  };
}

// ============================================================================
// EMPIRICAL CONSTANT RANGES
// ============================================================================

/**
 * Known ranges for empirical constants
 * 
 * EXTENSION POINT: Update these based on literature review or local studies
 */
const EMPIRICAL_CONSTANT_RANGES: Record<string, { 
  typical: number; 
  low: number; 
  high: number; 
  source: string;
  applicability: string;
}> = {
  treeCoolingCoefficient: {
    typical: 0.045,
    low: 0.025,
    high: 0.070,
    source: 'Bowler et al. (2010), Ziter et al. (2019)',
    applicability: 'Temperate to tropical climates; varies with species',
  },
  coolSurfaceCoefficient: {
    typical: 0.033,
    low: 0.020,
    high: 0.050,
    source: 'Santamouris (2014), Akbari et al. (2001)',
    applicability: 'Depends on initial albedo and climate zone',
  },
  synergyMultiplier: {
    typical: 1.12,
    low: 1.05,
    high: 1.20,
    source: 'Combined intervention studies',
    applicability: 'Higher in areas with both trees and cool surfaces',
  },
  urbanDensityPenalty: {
    typical: 0.85,
    low: 0.70,
    high: 0.95,
    source: 'Local Climate Zone studies',
    applicability: 'Dense urban areas see reduced intervention effectiveness',
  },
};

// ============================================================================
// CONFIDENCE CALCULATION
// ============================================================================

/**
 * Calculate confidence score for a simulation output
 */
export function calculateConfidence(input: ConfidenceInput): ConfidenceScore {
  // Calculate component scores
  const dataScore = calculateDataCompletenessScore(input.dataAvailability);
  const modelScore = calculateModelAssumptionScore(input);
  const empiricalScore = calculateEmpiricalConstantScore(input.simulationInput);
  const calibrationScore = calculateCalibrationScore(input.calibrationStatus);
  
  // Weighted average (data and calibration weighted higher)
  const weights = { data: 0.30, model: 0.20, empirical: 0.25, calibration: 0.25 };
  const overallScore = 
    dataScore.score * weights.data +
    modelScore.score * weights.model +
    empiricalScore.score * weights.empirical +
    calibrationScore.score * weights.calibration;
  
  // Determine confidence level
  const level = scoreToLevel(overallScore);
  
  // Calculate confidence band
  const confidenceBand = calculateConfidenceBand(input.simulationOutput, overallScore);
  
  // Generate explanation
  const explanation = generateExplanation(level, dataScore, modelScore, empiricalScore);
  
  // Generate recommendations
  const recommendations = generateConfidenceRecommendations(level, dataScore, calibrationScore);
  
  return {
    level,
    score: Math.round(overallScore),
    confidenceBand,
    breakdown: {
      dataCompleteness: dataScore,
      modelAssumptions: modelScore,
      empiricalConstants: empiricalScore,
      localCalibration: calibrationScore,
    },
    explanation,
    recommendations,
  };
}

/**
 * Calculate data completeness score
 */
function calculateDataCompletenessScore(data: ConfidenceInput['dataAvailability']): {
  score: number;
  factors: ReadonlyArray<DataCompletenessFactor>;
} {
  const factors: DataCompletenessFactor[] = [
    {
      name: 'Satellite Thermal Data',
      available: data.hasSatelliteThermalData,
      quality: data.hasSatelliteThermalData ? 'high' : 'missing',
      impact: 'Essential for baseline temperature mapping',
    },
    {
      name: 'Ground Sensor Data',
      available: data.hasGroundSensorData,
      quality: data.hasGroundSensorData ? 'high' : 'missing',
      impact: 'Validates satellite data and captures microclimates',
    },
    {
      name: 'Land Cover Classification',
      available: data.hasLandCoverData,
      quality: data.hasLandCoverData ? 'high' : 'missing',
      impact: 'Required for intervention targeting',
    },
    {
      name: 'Demographic Data',
      available: data.hasDemographicData,
      quality: data.hasDemographicData ? 'medium' : 'missing',
      impact: 'Needed for equity analysis',
    },
    {
      name: 'Historical Temperature Data',
      available: data.hasHistoricalData,
      quality: data.hasHistoricalData ? 'medium' : 'missing',
      impact: 'Enables trend analysis and validation',
    },
  ];
  
  const availableCount = factors.filter(f => f.available).length;
  let score = (availableCount / factors.length) * 80; // Max 80 from availability
  
  // Bonus for data freshness
  if (data.dataAge === 'current') score += 20;
  else if (data.dataAge === 'recent') score += 10;
  
  return { score: Math.min(100, score), factors };
}

/**
 * Calculate model assumption score
 */
function calculateModelAssumptionScore(input: ConfidenceInput): {
  score: number;
  factors: ReadonlyArray<ModelAssumptionFactor>;
} {
  const factors: ModelAssumptionFactor[] = [
    {
      assumption: 'Linear relationship between tree cover and cooling',
      validity: 'reasonable',
      sensitivity: 'high',
      mitigation: 'Diminishing returns model applied above 35% coverage',
    },
    {
      assumption: 'Steady-state thermal conditions',
      validity: 'reasonable',
      sensitivity: 'medium',
      mitigation: 'Results represent typical summer afternoon conditions',
    },
    {
      assumption: 'Uniform intervention distribution within zones',
      validity: 'uncertain',
      sensitivity: 'medium',
      mitigation: 'Zone-level results; actual placement affects outcomes',
    },
    {
      assumption: 'No major land use changes during implementation',
      validity: 'reasonable',
      sensitivity: 'low',
      mitigation: 'Scenario timelines assume stable urban form',
    },
    {
      assumption: 'Current climate conditions persist',
      validity: 'uncertain',
      sensitivity: 'high',
      mitigation: 'Climate change may amplify or reduce cooling benefits',
    },
  ];
  
  const validityScores = { well_established: 25, reasonable: 20, uncertain: 10, questionable: 5 };
  const score = factors.reduce((sum, f) => sum + validityScores[f.validity], 0);
  
  return { score: Math.min(100, score), factors };
}

/**
 * Calculate empirical constant reliability score
 */
function calculateEmpiricalConstantScore(simulationInput: SimulationInput): {
  score: number;
  factors: ReadonlyArray<EmpiricalConstantFactor>;
} {
  const factors: EmpiricalConstantFactor[] = Object.entries(EMPIRICAL_CONSTANT_RANGES).map(
    ([constant, range]) => ({
      constant,
      value: range.typical,
      range: { low: range.low, high: range.high },
      source: range.source,
      applicability: range.applicability,
    })
  );
  
  // Score based on how well-constrained the ranges are
  // Narrower ranges = more confidence
  let score = 0;
  for (const range of Object.values(EMPIRICAL_CONSTANT_RANGES)) {
    const rangeWidth = (range.high - range.low) / range.typical;
    // Narrow range (<50% of typical) gets full points
    // Wide range (>100% of typical) gets minimal points
    if (rangeWidth < 0.5) score += 25;
    else if (rangeWidth < 0.75) score += 20;
    else if (rangeWidth < 1.0) score += 15;
    else score += 10;
  }
  
  return { score: Math.min(100, score), factors };
}

/**
 * Calculate local calibration score
 */
function calculateCalibrationScore(calibration: ConfidenceInput['calibrationStatus']): {
  score: number;
  status: 'calibrated' | 'partially_calibrated' | 'uncalibrated';
} {
  let score = 20; // Base score for using peer-reviewed model
  let status: 'calibrated' | 'partially_calibrated' | 'uncalibrated' = 'uncalibrated';
  
  if (calibration.isLocallyCalibratedModel) {
    score += 40;
    status = 'calibrated';
  } else if (calibration.similarCityStudiesAvailable) {
    score += 20;
    status = 'partially_calibrated';
  }
  
  if (calibration.validationStudiesAvailable) {
    score += 30;
  }
  
  return { score: Math.min(100, score), status };
}

/**
 * Convert numeric score to confidence level
 */
function scoreToLevel(score: number): ConfidenceLevel {
  if (score >= 75) return 'high';
  if (score >= 55) return 'medium';
  if (score >= 35) return 'low';
  return 'very_low';
}

/**
 * Calculate confidence band (temperature range)
 */
function calculateConfidenceBand(
  output: SimulationOutput,
  confidenceScore: number
): { low: number; high: number; unit: '°C' } {
  const baseDelta = output.temperatureDeltaCelsius;
  
  // Higher confidence = narrower band
  // At 100% confidence: ±10% of estimate
  // At 0% confidence: ±50% of estimate
  const uncertaintyMultiplier = 0.10 + (1 - confidenceScore / 100) * 0.40;
  
  const uncertainty = Math.abs(baseDelta) * uncertaintyMultiplier;
  
  return {
    low: Math.round((baseDelta - uncertainty) * 100) / 100,
    high: Math.round((baseDelta + uncertainty) * 100) / 100,
    unit: '°C',
  };
}

/**
 * Generate plain language explanation
 */
function generateExplanation(
  level: ConfidenceLevel,
  dataScore: { score: number; factors: ReadonlyArray<DataCompletenessFactor> },
  modelScore: { score: number; factors: ReadonlyArray<ModelAssumptionFactor> },
  empiricalScore: { score: number; factors: ReadonlyArray<EmpiricalConstantFactor> }
): ConfidenceExplanation {
  const levelDescriptions: Record<ConfidenceLevel, { summary: string; whatItMeans: string; analogy: string }> = {
    high: {
      summary: 'We have high confidence in this estimate.',
      whatItMeans: 'The prediction is based on good local data and well-validated scientific relationships. Actual outcomes are likely to be close to the estimate.',
      analogy: 'Like a weather forecast for tomorrow—pretty reliable, though not perfect.',
    },
    medium: {
      summary: 'We have moderate confidence in this estimate.',
      whatItMeans: 'The prediction is based on reasonable data and established science, but some local factors may cause actual results to differ from the estimate.',
      analogy: 'Like a weather forecast for next week—a good general guide, but plan for variation.',
    },
    low: {
      summary: 'We have limited confidence in this estimate.',
      whatItMeans: 'The prediction is based on general scientific principles, but significant data gaps or assumptions mean actual results could differ substantially.',
      analogy: 'Like a seasonal forecast—shows the general direction, but specific outcomes are uncertain.',
    },
    very_low: {
      summary: 'This is a rough estimate with significant uncertainty.',
      whatItMeans: 'The prediction should be treated as exploratory. Major data gaps or untested assumptions mean actual results could be very different.',
      analogy: 'Like a long-range climate projection—useful for planning, but not for precise decisions.',
    },
  };
  
  const desc = levelDescriptions[level];
  
  // Identify key factors
  const keyFactors: string[] = [];
  const missingData = dataScore.factors.filter(f => !f.available);
  if (missingData.length > 0) {
    keyFactors.push(`Missing data: ${missingData.map(f => f.name).join(', ')}`);
  }
  
  const uncertainAssumptions = modelScore.factors.filter(f => f.validity === 'uncertain');
  if (uncertainAssumptions.length > 0) {
    keyFactors.push(`Uncertain assumptions about: ${uncertainAssumptions.map(f => f.assumption.substring(0, 40)).join('; ')}`);
  }
  
  // How to improve
  const howToImprove: string[] = [];
  if (missingData.length > 0) {
    howToImprove.push(`Obtain ${missingData[0].name.toLowerCase()} to improve estimate`);
  }
  howToImprove.push('Conduct local calibration study with ground measurements');
  howToImprove.push('Implement pilot project and compare actual vs. predicted results');
  
  return {
    summary: desc.summary,
    whatItMeans: desc.whatItMeans,
    keyFactors,
    howToImprove,
    analogy: desc.analogy,
  };
}

/**
 * Generate recommendations based on confidence level
 */
function generateConfidenceRecommendations(
  level: ConfidenceLevel,
  dataScore: { score: number; factors: ReadonlyArray<DataCompletenessFactor> },
  calibrationScore: { score: number; status: 'calibrated' | 'partially_calibrated' | 'uncalibrated' }
): ReadonlyArray<string> {
  const recommendations: string[] = [];
  
  if (level === 'very_low' || level === 'low') {
    recommendations.push('Consider this estimate as directional guidance only, not a precise prediction');
    recommendations.push('Implement a small-scale pilot project before city-wide rollout');
  }
  
  if (calibrationScore.status === 'uncalibrated') {
    recommendations.push('Invest in local model calibration to improve prediction accuracy');
  }
  
  const missingData = dataScore.factors.filter(f => !f.available);
  if (missingData.some(f => f.name.includes('Thermal'))) {
    recommendations.push('Acquire thermal satellite imagery to establish accurate baseline temperatures');
  }
  
  if (level === 'medium' || level === 'high') {
    recommendations.push('Confidence level supports moving forward with planning, with monitoring to validate predictions');
  }
  
  return recommendations;
}

/**
 * Quick confidence check (simplified version)
 */
export function quickConfidenceCheck(
  hasLocalData: boolean,
  isCalibrated: boolean
): { level: ConfidenceLevel; band: string } {
  if (hasLocalData && isCalibrated) {
    return { level: 'high', band: '±15%' };
  } else if (hasLocalData || isCalibrated) {
    return { level: 'medium', band: '±25%' };
  } else {
    return { level: 'low', band: '±40%' };
  }
}
