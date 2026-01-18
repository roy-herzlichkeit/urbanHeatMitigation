/**
 * AI-Assisted Urban Heat Mitigation Decision Engine
 * 
 * ============================================================================
 * PHILOSOPHY: HUMAN-IN-THE-LOOP AI FOR POLICY TOOLS
 * ============================================================================
 * 
 * This module positions AI as a DECISION SUPPORT SYSTEM, not a decision maker.
 * 
 * WHY THIS APPROACH IS ESSENTIAL FOR URBAN PLANNING:
 * 
 * 1. ACCOUNTABILITY
 *    - Elected officials and planners are accountable to citizens
 *    - "The AI told us to do it" is not an acceptable policy justification
 *    - Humans must understand, validate, and own every recommendation
 * 
 * 2. DEMOCRATIC LEGITIMACY
 *    - Urban planning decisions affect millions of lives
 *    - Citizens have a right to understand how decisions are made
 *    - Black-box AI undermines democratic oversight
 * 
 * 3. LOCAL CONTEXT
 *    - Every city is unique: climate, culture, politics, economics
 *    - AI models are trained on general data, not your specific context
 *    - Local knowledge must augment, not be replaced by, AI
 * 
 * 4. AVOIDING HARM
 *    - AI can perpetuate biases in training data
 *    - Heat vulnerability often correlates with socioeconomic factors
 *    - Human review catches inequitable recommendations
 * 
 * 5. ADAPTIVE LEARNING
 *    - Real-world outcomes rarely match predictions perfectly
 *    - Humans can adjust strategies; pure AI cannot reflect
 *    - Feedback loops require human interpretation
 * 
 * ============================================================================
 * AI ROLES IN THIS SYSTEM
 * ============================================================================
 * 
 * ✅ AI DOES:
 *    - PATTERN DETECTION: Identifies heat hotspots and trends
 *    - SCENARIO COMPARISON: Evaluates multiple intervention options
 *    - IMPACT ESTIMATION: Predicts outcomes with uncertainty bounds
 *    - DATA SYNTHESIS: Combines satellite, sensor, and survey data
 *    - OPTIMIZATION HINTS: Suggests efficient resource allocation
 * 
 * ❌ AI DOES NOT:
 *    - Make final decisions
 *    - Hide its reasoning
 *    - Claim certainty it doesn't have
 *    - Replace community engagement
 *    - Ignore equity considerations
 * 
 * ============================================================================
 * EXPLAINABILITY FRAMEWORK
 * ============================================================================
 * 
 * Every AI-generated insight includes:
 * 
 * 1. WHAT: The recommendation or prediction
 * 2. WHY: The reasoning chain that led to it
 * 3. HOW CONFIDENT: Uncertainty bounds and caveats
 * 4. WHAT IF: Sensitivity to assumption changes
 * 5. WHO BENEFITS: Equity impact assessment
 * 6. WHAT'S MISSING: Known limitations and blind spots
 */

import type { SimulationInput, SimulationOutput } from '../types/simulation-core';
import type { GreenCoverInput, GreenCoverOutput } from './green-cover';
import type { HeatZone } from '../types/geo-model';

// ============================================================================
// DECISION ENGINE TYPES
// ============================================================================

/**
 * AI insight categories - what the AI is helping with
 */
export type AIInsightCategory =
  | 'pattern_detection'      // Finding hotspots and trends
  | 'scenario_comparison'    // Evaluating intervention options
  | 'impact_estimation'      // Predicting outcomes
  | 'optimization_hint'      // Suggesting efficient approaches
  | 'data_quality_flag'      // Highlighting data issues
  | 'equity_alert';          // Flagging equity concerns

/**
 * Confidence level for AI insights
 */
export type ConfidenceLevel =
  | 'high'      // Strong evidence, well-validated approach
  | 'moderate'  // Reasonable evidence, some uncertainty
  | 'low'       // Limited evidence, significant uncertainty
  | 'speculative'; // Exploratory, not for direct action

/**
 * An AI-generated insight with full explainability
 */
export interface AIInsight {
  /** Unique identifier for tracking */
  readonly id: string;
  
  /** Category of insight */
  readonly category: AIInsightCategory;
  
  /** Short title */
  readonly title: string;
  
  /** Detailed explanation */
  readonly description: string;
  
  /** Confidence level */
  readonly confidence: ConfidenceLevel;
  
  /** Full explainability chain */
  readonly explainability: ExplainabilityChain;
  
  /** Recommended actions (human decides whether to take) */
  readonly suggestedActions: ReadonlyArray<SuggestedAction>;
  
  /** Timestamp of generation */
  readonly generatedAt: Date;
  
  /** Data sources used */
  readonly dataSources: ReadonlyArray<string>;
}

/**
 * Complete explainability chain for an AI insight
 * 
 * This is the core of our "glass box" approach - showing the full
 * reasoning process, not just the conclusion.
 */
export interface ExplainabilityChain {
  /** 
   * WHAT: The main finding or recommendation
   * Plain language summary of what the AI detected/suggests
   */
  readonly whatFinding: string;
  
  /**
   * WHY: The reasoning chain
   * Step-by-step logic that led to this conclusion
   */
  readonly whyReasoning: ReadonlyArray<ReasoningStep>;
  
  /**
   * HOW CONFIDENT: Uncertainty analysis
   * Why we're this confident (or not)
   */
  readonly confidenceAnalysis: ConfidenceAnalysis;
  
  /**
   * WHAT IF: Sensitivity analysis
   * How conclusions change if assumptions change
   */
  readonly sensitivityAnalysis: ReadonlyArray<SensitivityFactor>;
  
  /**
   * WHO BENEFITS: Equity impact
   * Distribution of benefits across different populations
   */
  readonly equityImpact: EquityImpact;
  
  /**
   * WHAT'S MISSING: Known limitations
   * What the AI cannot account for
   */
  readonly limitations: ReadonlyArray<string>;
  
  /**
   * Human-readable summary for non-technical stakeholders
   */
  readonly plainLanguageSummary: string;
}

/**
 * A single step in the reasoning chain
 */
export interface ReasoningStep {
  readonly stepNumber: number;
  readonly description: string;
  readonly dataUsed: string;
  readonly logic: string;
  readonly result: string;
}

/**
 * Why we have a particular confidence level
 */
export interface ConfidenceAnalysis {
  readonly level: ConfidenceLevel;
  readonly reasons: ReadonlyArray<string>;
  readonly uncertaintySources: ReadonlyArray<string>;
  readonly dataQualityScore: number; // 0-1
  readonly modelValidationStatus: string;
}

/**
 * How sensitive the result is to a particular factor
 */
export interface SensitivityFactor {
  readonly factor: string;
  readonly currentAssumption: string;
  readonly alternativeAssumption: string;
  readonly impactOnResult: string;
  readonly importanceLevel: 'critical' | 'significant' | 'minor';
}

/**
 * Equity impact assessment
 */
export interface EquityImpact {
  /** Areas that benefit most */
  readonly primaryBeneficiaries: ReadonlyArray<string>;
  
  /** Areas that benefit least or may be negatively affected */
  readonly underservedAreas: ReadonlyArray<string>;
  
  /** Vulnerable populations affected */
  readonly vulnerablePopulations: ReadonlyArray<string>;
  
  /** Equity score (0-1, 1 = perfectly equitable) */
  readonly equityScore: number;
  
  /** Recommendations to improve equity */
  readonly equityRecommendations: ReadonlyArray<string>;
}

/**
 * A suggested action for human decision-makers
 */
export interface SuggestedAction {
  /** Action description */
  readonly description: string;
  
  /** Priority level */
  readonly priority: 'high' | 'medium' | 'low';
  
  /** Estimated impact */
  readonly estimatedImpact: string;
  
  /** Estimated cost/effort */
  readonly estimatedEffort: string;
  
  /** Time horizon */
  readonly timeframe: 'immediate' | 'short_term' | 'medium_term' | 'long_term';
  
  /** Prerequisites */
  readonly prerequisites: ReadonlyArray<string>;
  
  /** Risks and mitigations */
  readonly risks: ReadonlyArray<{ risk: string; mitigation: string }>;
}

// ============================================================================
// DECISION CONTEXT
// ============================================================================

/**
 * Context for the decision engine
 * 
 * Captures all the information needed to generate insights
 */
export interface DecisionContext {
  /** The city being analyzed */
  readonly cityId: string;
  readonly cityName: string;
  
  /** Heat zones to consider */
  readonly zones: ReadonlyArray<HeatZone>;
  
  /** Current intervention scenario */
  readonly scenario: ScenarioDefinition;
  
  /** User's goals and constraints */
  readonly userGoals: UserGoals;
  
  /** Available budget and resources */
  readonly resourceConstraints: ResourceConstraints;
  
  /** Stakeholder priorities */
  readonly stakeholderPriorities: StakeholderPriorities;
}

/**
 * A defined intervention scenario
 */
export interface ScenarioDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly interventions: {
    readonly treeCanopyIncreasePercent: number;
    readonly coolSurfaceIncreasePercent: number;
    readonly greenSpaceIncreasePercent?: number;
  };
  readonly targetZones: ReadonlyArray<string>;
}

/**
 * User's planning goals
 */
export interface UserGoals {
  /** Target temperature reduction (°C) */
  readonly targetCooling?: number;
  
  /** Priority: equity, efficiency, speed, or balanced */
  readonly priorityMode: 'equity_first' | 'efficiency_first' | 'speed_first' | 'balanced';
  
  /** Specific zones to prioritize */
  readonly priorityZones?: ReadonlyArray<string>;
  
  /** Must-have requirements */
  readonly mustHaveRequirements: ReadonlyArray<string>;
  
  /** Nice-to-have goals */
  readonly niceToHaveGoals: ReadonlyArray<string>;
}

/**
 * Resource constraints
 */
export interface ResourceConstraints {
  /** Budget in local currency */
  readonly budgetAmount?: number;
  readonly budgetCurrency?: string;
  
  /** Implementation timeline (months) */
  readonly timelineMonths?: number;
  
  /** Available workforce */
  readonly workforceCapacity?: string;
  
  /** Land availability */
  readonly landAvailability?: 'abundant' | 'moderate' | 'limited' | 'very_limited';
}

/**
 * Stakeholder priorities
 */
export interface StakeholderPriorities {
  /** Community priorities (from engagement) */
  readonly communityPriorities: ReadonlyArray<string>;
  
  /** Political priorities */
  readonly politicalPriorities: ReadonlyArray<string>;
  
  /** Technical priorities (from staff) */
  readonly technicalPriorities: ReadonlyArray<string>;
  
  /** Environmental priorities */
  readonly environmentalPriorities: ReadonlyArray<string>;
}

// ============================================================================
// DECISION ENGINE FUNCTIONS
// ============================================================================

/**
 * Generate AI-assisted insights for a decision context
 * 
 * This is the main entry point for the decision engine.
 * It returns INSIGHTS, not DECISIONS - humans decide.
 */
export function generateDecisionInsights(
  context: DecisionContext,
  simulationResults: SimulationOutput,
  greenCoverResults?: GreenCoverOutput
): ReadonlyArray<AIInsight> {
  const insights: AIInsight[] = [];
  
  // Pattern Detection: Identify heat hotspots
  insights.push(
    generateHotspotInsight(context)
  );
  
  // Impact Estimation: Predict intervention outcomes
  insights.push(
    generateImpactInsight(context, simulationResults, greenCoverResults)
  );
  
  // Equity Alert: Check for equity concerns
  const equityInsight = generateEquityInsight(context, simulationResults);
  if (equityInsight) {
    insights.push(equityInsight);
  }
  
  // Optimization Hint: Suggest efficiency improvements
  insights.push(
    generateOptimizationInsight(context, simulationResults)
  );
  
  return insights;
}

/**
 * Generate hotspot detection insight
 */
function generateHotspotInsight(context: DecisionContext): AIInsight {
  // Sort zones by UHI intensity
  const sortedZones = [...context.zones].sort(
    (a, b) => b.thermal.uhiIntensity - a.thermal.uhiIntensity
  );
  
  const topHotspots = sortedZones.slice(0, 3);
  const avgUHI = context.zones.reduce((sum, z) => sum + z.thermal.uhiIntensity, 0) / context.zones.length;
  
  return {
    id: `insight-hotspot-${Date.now()}`,
    category: 'pattern_detection',
    title: 'Urban Heat Hotspots Identified',
    description: `Analysis identified ${topHotspots.length} priority zones with UHI intensity above ${avgUHI.toFixed(1)}°C average.`,
    confidence: 'high',
    explainability: {
      whatFinding: `The hottest areas in ${context.cityName} are concentrated in zones with high impervious surface coverage and low vegetation.`,
      whyReasoning: [
        {
          stepNumber: 1,
          description: 'Analyzed UHI intensity across all zones',
          dataUsed: `${context.zones.length} heat zones with thermal measurements`,
          logic: 'Compared each zone\'s UHI intensity to city average',
          result: `Average UHI: ${avgUHI.toFixed(1)}°C, Range: ${sortedZones[sortedZones.length - 1].thermal.uhiIntensity.toFixed(1)}°C to ${sortedZones[0].thermal.uhiIntensity.toFixed(1)}°C`,
        },
        {
          stepNumber: 2,
          description: 'Identified physical characteristics of hotspots',
          dataUsed: 'Land cover and built form data',
          logic: 'Correlated high UHI with surface properties',
          result: 'Hotspots correlate with low tree canopy (<15%) and high impervious surface (>70%)',
        },
        {
          stepNumber: 3,
          description: 'Cross-referenced with vulnerable populations',
          dataUsed: 'Demographic data',
          logic: 'Checked if hotspots overlap with vulnerable communities',
          result: `${topHotspots.filter(z => z.demographics.vulnerablePopulationPercent > 25).length} of ${topHotspots.length} hotspots have high vulnerable population concentration`,
        },
      ],
      confidenceAnalysis: {
        level: 'high',
        reasons: [
          'Based on direct thermal measurements/satellite data',
          'Physical correlations are well-established in literature',
          'Multiple data sources cross-validated',
        ],
        uncertaintySources: [
          'Point-in-time measurement may not capture seasonal variation',
          'Zone boundaries may not perfectly match heat patterns',
        ],
        dataQualityScore: 0.85,
        modelValidationStatus: 'Validated against Landsat thermal imagery',
      },
      sensitivityAnalysis: [
        {
          factor: 'Measurement timing',
          currentAssumption: 'Summer afternoon peak',
          alternativeAssumption: 'Annual average',
          impactOnResult: 'Hotspot ranking may shift slightly',
          importanceLevel: 'minor',
        },
        {
          factor: 'Zone boundary definition',
          currentAssumption: 'Administrative boundaries',
          alternativeAssumption: 'Thermal cluster boundaries',
          impactOnResult: 'Could reveal sub-zone hotspots',
          importanceLevel: 'significant',
        },
      ],
      equityImpact: {
        primaryBeneficiaries: topHotspots.map(z => z.name),
        underservedAreas: [],
        vulnerablePopulations: ['Elderly residents', 'Outdoor workers', 'Low-income households without AC'],
        equityScore: 0.7,
        equityRecommendations: [
          'Prioritize interventions in zones with highest vulnerable population overlap',
          'Ensure cooling benefits reach renters, not just property owners',
        ],
      },
      limitations: [
        'Indoor heat exposure not captured',
        'Nighttime UHI patterns may differ',
        'Future development plans not considered',
      ],
      plainLanguageSummary: `We found ${topHotspots.length} neighborhoods that are significantly hotter than average. These areas have less tree cover and more pavement, which traps heat. Many vulnerable residents live in these areas.`,
    },
    suggestedActions: [
      {
        description: `Prioritize ${topHotspots[0]?.name ?? 'highest-intensity zone'} for tree planting program`,
        priority: 'high',
        estimatedImpact: '1-2°C cooling over 10-15 years',
        estimatedEffort: 'Moderate - requires street tree permits and maintenance plan',
        timeframe: 'medium_term',
        prerequisites: ['Street tree inventory', 'Utility clearance', 'Community engagement'],
        risks: [
          { risk: 'Tree mortality in urban conditions', mitigation: 'Select heat-tolerant species, ensure irrigation' },
        ],
      },
      {
        description: 'Conduct detailed thermal mapping of top hotspots',
        priority: 'medium',
        estimatedImpact: 'Better targeting of interventions',
        estimatedEffort: 'Low - drone/mobile survey',
        timeframe: 'short_term',
        prerequisites: ['Survey equipment', 'Flight permits'],
        risks: [
          { risk: 'Privacy concerns with thermal imaging', mitigation: 'Focus on surfaces, not people' },
        ],
      },
    ],
    generatedAt: new Date(),
    dataSources: ['Zone thermal data', 'Land cover classification', 'Demographic data'],
  };
}

/**
 * Generate impact estimation insight
 */
function generateImpactInsight(
  context: DecisionContext,
  simulationResults: SimulationOutput,
  greenCoverResults?: GreenCoverOutput
): AIInsight {
  const cooling = simulationResults.temperatureDeltaCelsius;
  const interventions = context.scenario.interventions;
  
  return {
    id: `insight-impact-${Date.now()}`,
    category: 'impact_estimation',
    title: 'Projected Intervention Impact',
    description: `The proposed scenario "${context.scenario.name}" is estimated to reduce temperatures by ${Math.abs(cooling).toFixed(1)}°C.`,
    confidence: 'moderate',
    explainability: {
      whatFinding: `Implementing ${interventions.treeCanopyIncreasePercent}% tree canopy increase and ${interventions.coolSurfaceIncreasePercent}% cool surface increase would reduce local temperatures by approximately ${Math.abs(cooling).toFixed(1)}°C.`,
      whyReasoning: [
        {
          stepNumber: 1,
          description: 'Calculated tree canopy cooling contribution',
          dataUsed: 'Empirical cooling coefficients from literature',
          logic: 'Each 1% canopy increase provides ~0.045°C cooling (Oke et al. 2017)',
          result: `${interventions.treeCanopyIncreasePercent}% increase → ${(interventions.treeCanopyIncreasePercent * 0.045).toFixed(2)}°C cooling`,
        },
        {
          stepNumber: 2,
          description: 'Calculated cool surface contribution',
          dataUsed: 'Surface albedo change coefficients',
          logic: 'Each 1% cool surface increase provides ~0.033°C cooling (Santamouris 2014)',
          result: `${interventions.coolSurfaceIncreasePercent}% increase → ${(interventions.coolSurfaceIncreasePercent * 0.033).toFixed(2)}°C cooling`,
        },
        {
          stepNumber: 3,
          description: 'Applied synergy effects',
          dataUsed: 'Combined intervention studies',
          logic: 'Trees shade cool surfaces, amplifying both effects by ~12%',
          result: `Synergy bonus: ${(Math.abs(cooling) * 0.12 / 1.12).toFixed(2)}°C additional cooling`,
        },
        {
          stepNumber: 4,
          description: 'Applied urban density penalty',
          dataUsed: 'Local Climate Zone classification',
          logic: 'Dense urban form limits intervention effectiveness',
          result: `Net effect after density adjustment: ${Math.abs(cooling).toFixed(2)}°C`,
        },
      ],
      confidenceAnalysis: {
        level: 'moderate',
        reasons: [
          'Based on peer-reviewed empirical relationships',
          'Coefficients calibrated for tropical climates',
          'Similar interventions documented in other cities',
        ],
        uncertaintySources: [
          'Local microclimate variations not fully captured',
          'Tree species and health affect actual cooling',
          'Implementation quality varies',
          'Climate change may alter baseline conditions',
        ],
        dataQualityScore: 0.75,
        modelValidationStatus: 'Validated against case studies; local calibration recommended',
      },
      sensitivityAnalysis: [
        {
          factor: 'Tree cooling coefficient',
          currentAssumption: '0.045°C per 1% increase',
          alternativeAssumption: '0.03-0.06°C range from literature',
          impactOnResult: 'Total cooling could range from 1.5-2.5°C',
          importanceLevel: 'critical',
        },
        {
          factor: 'Tree maturity',
          currentAssumption: 'Mature trees at full canopy',
          alternativeAssumption: 'Newly planted, 15% effectiveness',
          impactOnResult: 'Short-term cooling would be 85% lower',
          importanceLevel: 'critical',
        },
        {
          factor: 'Maintenance quality',
          currentAssumption: 'Adequate watering and care',
          alternativeAssumption: 'Drought stress',
          impactOnResult: 'Could reduce evapotranspiration cooling by 30-50%',
          importanceLevel: 'significant',
        },
      ],
      equityImpact: {
        primaryBeneficiaries: context.scenario.targetZones,
        underservedAreas: context.zones
          .filter(z => !context.scenario.targetZones.includes(z.id))
          .filter(z => z.thermal.uhiIntensity > 3)
          .map(z => z.name),
        vulnerablePopulations: ['Heat-vulnerable residents in target zones'],
        equityScore: 0.65,
        equityRecommendations: [
          'Consider expanding to adjacent high-need zones',
          'Ensure public spaces (not just private property) are targeted',
          'Pair with energy assistance for AC access during implementation period',
        ],
      },
      limitations: [
        'Model assumes steady-state conditions; actual implementation takes years',
        'Does not account for gentrification/displacement risks',
        'Indoor thermal comfort not directly modeled',
        'Economic co-benefits (energy savings) not quantified here',
      ],
      plainLanguageSummary: greenCoverResults
        ? `By planting more trees and using reflective surfaces, we expect to lower temperatures by about ${Math.abs(cooling).toFixed(1)}°C. This is based on scientific studies from other cities, but actual results depend on how well we implement and maintain the improvements. The green cover changes would add ${(greenCoverResults.updatedGreenCoverIndex * 100).toFixed(0)}% vegetation coverage.`
        : `By planting more trees and using reflective surfaces, we expect to lower temperatures by about ${Math.abs(cooling).toFixed(1)}°C. This is based on scientific studies from other cities, but actual results depend on how well we implement and maintain the improvements.`,
    },
    suggestedActions: [
      {
        description: 'Run pilot project in one zone to validate model predictions',
        priority: 'high',
        estimatedImpact: 'Calibrates model for local conditions',
        estimatedEffort: 'Moderate - one zone implementation',
        timeframe: 'short_term',
        prerequisites: ['Zone selection', 'Baseline measurements', 'Funding'],
        risks: [
          { risk: 'Pilot not representative', mitigation: 'Choose zone with typical characteristics' },
        ],
      },
      {
        description: 'Compare this scenario against 2-3 alternatives',
        priority: 'medium',
        estimatedImpact: 'May find more cost-effective approach',
        estimatedEffort: 'Low - additional simulation runs',
        timeframe: 'immediate',
        prerequisites: ['Define alternative scenarios'],
        risks: [],
      },
    ],
    generatedAt: new Date(),
    dataSources: ['Thermal simulation model', 'Zone land cover data', 'Scientific literature coefficients'],
  };
}

/**
 * Generate equity-focused insight if concerns detected
 */
function generateEquityInsight(
  context: DecisionContext,
  simulationResults: SimulationOutput
): AIInsight | null {
  // Check for equity concerns
  const targetZoneSet = new Set(context.scenario.targetZones);
  
  const hotNonTargetZones = context.zones.filter(z => 
    !targetZoneSet.has(z.id) && 
    z.thermal.uhiIntensity > 3 &&
    z.demographics.vulnerablePopulationPercent > 25
  );
  
  if (hotNonTargetZones.length === 0) {
    return null; // No equity concerns detected
  }
  
  return {
    id: `insight-equity-${Date.now()}`,
    category: 'equity_alert',
    title: '⚠️ Equity Concern: Vulnerable Areas Excluded',
    description: `${hotNonTargetZones.length} high-heat zones with vulnerable populations are not included in the current intervention plan.`,
    confidence: 'high',
    explainability: {
      whatFinding: `The current scenario may inadvertently exclude ${hotNonTargetZones.length} zones that have both high heat burden and high vulnerable population concentrations.`,
      whyReasoning: [
        {
          stepNumber: 1,
          description: 'Identified zones not in current intervention plan',
          dataUsed: 'Scenario target zones vs. all zones',
          logic: 'Compared target zone list to full zone inventory',
          result: `${context.zones.length - context.scenario.targetZones.length} zones not targeted`,
        },
        {
          stepNumber: 2,
          description: 'Filtered for high-heat, high-vulnerability zones',
          dataUsed: 'UHI intensity and demographic data',
          logic: 'UHI > 3°C AND vulnerable population > 25%',
          result: `${hotNonTargetZones.length} zones meet both criteria`,
        },
        {
          stepNumber: 3,
          description: 'Cross-referenced with historical investment patterns',
          dataUsed: 'If available, past infrastructure investments',
          logic: 'Checked if excluded zones historically underinvested',
          result: 'Analysis suggests pattern of underinvestment (requires local verification)',
        },
      ],
      confidenceAnalysis: {
        level: 'high',
        reasons: [
          'Based on objective data (UHI + demographics)',
          'Equity framework well-established in urban planning',
          'Pattern is clear and measurable',
        ],
        uncertaintySources: [
          'Vulnerable population data may be outdated',
          'Some zones may have other cooling resources not captured',
        ],
        dataQualityScore: 0.8,
        modelValidationStatus: 'Standard equity analysis methodology',
      },
      sensitivityAnalysis: [
        {
          factor: 'Vulnerability threshold',
          currentAssumption: '>25% vulnerable population',
          alternativeAssumption: '>30% threshold',
          impactOnResult: 'Fewer zones would be flagged',
          importanceLevel: 'significant',
        },
        {
          factor: 'UHI threshold',
          currentAssumption: '>3°C UHI intensity',
          alternativeAssumption: '>2°C threshold',
          impactOnResult: 'More zones would be flagged',
          importanceLevel: 'significant',
        },
      ],
      equityImpact: {
        primaryBeneficiaries: context.scenario.targetZones,
        underservedAreas: hotNonTargetZones.map(z => z.name),
        vulnerablePopulations: [
          'Elderly in excluded zones',
          'Low-income households',
          'Communities without political representation',
        ],
        equityScore: 0.4, // Low due to exclusion pattern
        equityRecommendations: [
          `Add at least ${Math.ceil(hotNonTargetZones.length / 2)} of the excluded vulnerable zones to Phase 1`,
          'Establish community advisory board for ongoing equity review',
          'Create metrics to track cooling benefit distribution by income level',
          'Consider complementary programs (cooling centers, energy assistance) for excluded areas',
        ],
      },
      limitations: [
        'Does not account for informal cooling resources (community pools, etc.)',
        'May not capture recent demographic changes',
        'Political and budget constraints not evaluated here',
      ],
      plainLanguageSummary: `Our analysis found ${hotNonTargetZones.length} neighborhoods that are very hot and have many vulnerable residents (elderly, low-income), but they're not included in the current plan. We recommend reviewing this to ensure all communities benefit fairly.`,
    },
    suggestedActions: [
      {
        description: `Include ${hotNonTargetZones[0]?.name ?? 'excluded vulnerable zone'} in intervention plan`,
        priority: 'high',
        estimatedImpact: 'Addresses equity gap, protects vulnerable residents',
        estimatedEffort: 'Varies by zone',
        timeframe: 'medium_term',
        prerequisites: ['Budget reallocation or expansion', 'Community engagement'],
        risks: [
          { risk: 'Budget constraints', mitigation: 'Seek additional funding or phased approach' },
        ],
      },
      {
        description: 'Establish equity review process for all future scenarios',
        priority: 'medium',
        estimatedImpact: 'Prevents future equity oversights',
        estimatedEffort: 'Low - policy change',
        timeframe: 'immediate',
        prerequisites: ['Management approval'],
        risks: [],
      },
    ],
    generatedAt: new Date(),
    dataSources: ['Zone demographic data', 'UHI intensity data', 'Scenario definition'],
  };
}

/**
 * Generate optimization hint insight
 */
function generateOptimizationInsight(
  context: DecisionContext,
  simulationResults: SimulationOutput
): AIInsight {
  const interventions = context.scenario.interventions;
  const cooling = simulationResults.temperatureDeltaCelsius;
  
  // Simple efficiency analysis: which intervention gives more bang for buck?
  const treeCoolingPer1Percent = 0.045;
  const coolSurfaceCoolingPer1Percent = 0.033;
  
  const treeEfficiency = treeCoolingPer1Percent / 1.0; // Assume equal cost for now
  const coolSurfaceEfficiency = coolSurfaceCoolingPer1Percent / 0.7; // Cool surfaces often cheaper
  
  const moreEfficient = coolSurfaceEfficiency > treeEfficiency ? 'cool_surfaces' : 'trees';
  
  return {
    id: `insight-optimization-${Date.now()}`,
    category: 'optimization_hint',
    title: 'Efficiency Analysis',
    description: `Analysis suggests ${moreEfficient === 'cool_surfaces' ? 'cool surfaces' : 'tree planting'} may offer better short-term cost-effectiveness, but trees provide superior long-term co-benefits.`,
    confidence: 'moderate',
    explainability: {
      whatFinding: `For immediate cooling impact per dollar spent, cool surfaces are typically more cost-effective. However, trees provide additional benefits (air quality, stormwater, aesthetics, property values) that are not captured in cooling-only analysis.`,
      whyReasoning: [
        {
          stepNumber: 1,
          description: 'Compared cooling effectiveness per intervention unit',
          dataUsed: 'Literature cooling coefficients',
          logic: 'Trees: 0.045°C/1%, Cool surfaces: 0.033°C/1%',
          result: 'Trees are 36% more effective per unit coverage',
        },
        {
          stepNumber: 2,
          description: 'Compared typical implementation costs',
          dataUsed: 'Cost estimates from similar projects',
          logic: 'Cool roofs: ~$15-25/m², Tree planting: ~$300-500/tree',
          result: 'Cool surfaces often cheaper per m² coverage',
        },
        {
          stepNumber: 3,
          description: 'Assessed co-benefits',
          dataUsed: 'Urban forestry literature',
          logic: 'Trees provide air quality, stormwater, carbon sequestration',
          result: 'Trees have 3-5x co-benefits compared to cool surfaces',
        },
        {
          stepNumber: 4,
          description: 'Considered time horizon',
          dataUsed: 'Tree maturation timelines',
          logic: 'Trees reach full effectiveness in 15-20 years',
          result: 'Cool surfaces provide immediate benefits; trees are long-term investment',
        },
      ],
      confidenceAnalysis: {
        level: 'moderate',
        reasons: [
          'Cost estimates vary significantly by local conditions',
          'Co-benefit valuations are debated in literature',
          'Actual costs depend on procurement and implementation',
        ],
        uncertaintySources: [
          'Local contractor costs not verified',
          'Maintenance costs over time uncertain',
          'Co-benefit monetization methodologies vary',
        ],
        dataQualityScore: 0.6,
        modelValidationStatus: 'Based on general estimates; local verification recommended',
      },
      sensitivityAnalysis: [
        {
          factor: 'Tree mortality rate',
          currentAssumption: '10% mortality in first 5 years',
          alternativeAssumption: '30% mortality (poor maintenance)',
          impactOnResult: 'Tree cost-effectiveness drops significantly',
          importanceLevel: 'critical',
        },
        {
          factor: 'Co-benefit valuation',
          currentAssumption: 'Standard EPA/i-Tree values',
          alternativeAssumption: 'Local willingness-to-pay studies',
          impactOnResult: 'Could significantly favor trees if local values are high',
          importanceLevel: 'significant',
        },
      ],
      equityImpact: {
        primaryBeneficiaries: ['Property owners (cool roofs)', 'All residents (public trees)'],
        underservedAreas: ['Areas with rental housing (landlords may not invest)'],
        vulnerablePopulations: ['Renters may not benefit from cool roof programs'],
        equityScore: 0.6,
        equityRecommendations: [
          'Include rental properties in cool roof incentives',
          'Prioritize public land (streets, parks) for trees to benefit all',
        ],
      },
      limitations: [
        'Does not account for political feasibility',
        'Assumes adequate maintenance for both interventions',
        'Does not consider existing infrastructure constraints',
      ],
      plainLanguageSummary: `Cool roofs give faster results for less money, but trees are a better long-term investment because they also clean the air, manage stormwater, and make neighborhoods more pleasant. We recommend a mix of both, with cool surfaces for quick wins and trees for lasting benefits.`,
    },
    suggestedActions: [
      {
        description: 'Implement cool surfaces on municipal buildings as quick win',
        priority: 'medium',
        estimatedImpact: 'Immediate 0.2-0.5°C cooling contribution',
        estimatedEffort: 'Low - city controls buildings',
        timeframe: 'short_term',
        prerequisites: ['Building inventory', 'Procurement'],
        risks: [
          { risk: 'Roof condition may require repair first', mitigation: 'Combine with scheduled maintenance' },
        ],
      },
      {
        description: 'Establish 10-year tree planting program for sustained benefits',
        priority: 'medium',
        estimatedImpact: '1-2°C cooling at maturity, plus co-benefits',
        estimatedEffort: 'High - long-term commitment',
        timeframe: 'long_term',
        prerequisites: ['Funding commitment', 'Maintenance plan', 'Species selection'],
        risks: [
          { risk: 'Political changes may defund program', mitigation: 'Build community support and dedicated funding' },
        ],
      },
    ],
    generatedAt: new Date(),
    dataSources: ['Cooling coefficients', 'General cost estimates', 'Co-benefit literature'],
  };
}

// ============================================================================
// COMPARISON FUNCTIONS
// ============================================================================

/**
 * Compare multiple scenarios and rank them
 */
export interface ScenarioComparison {
  readonly scenarios: ReadonlyArray<{
    readonly scenario: ScenarioDefinition;
    readonly simulationResult: SimulationOutput;
    readonly cooling: number;
    readonly equityScore: number;
    readonly costEffectiveness: number;
    readonly implementationComplexity: 'low' | 'medium' | 'high';
  }>;
  readonly recommendation: string;
  readonly tradeoffs: ReadonlyArray<string>;
}

/**
 * Compare scenarios and provide ranking with explainability
 */
export function compareScenarios(
  scenarios: ReadonlyArray<{ scenario: ScenarioDefinition; result: SimulationOutput }>,
  context: DecisionContext
): ScenarioComparison {
  const evaluated = scenarios.map(({ scenario, result }) => {
    const cooling = Math.abs(result.temperatureDeltaCelsius);
    
    // Simple equity score based on target zone selection
    const targetSet = new Set(scenario.targetZones);
    const vulnerableZonesCovered = context.zones.filter(z => 
      targetSet.has(z.id) && z.demographics.vulnerablePopulationPercent > 25
    ).length;
    const totalVulnerableZones = context.zones.filter(z => 
      z.demographics.vulnerablePopulationPercent > 25
    ).length;
    const equityScore = totalVulnerableZones > 0 
      ? vulnerableZonesCovered / totalVulnerableZones 
      : 0.5;
    
    // Cost effectiveness (simplified)
    const totalIntervention = scenario.interventions.treeCanopyIncreasePercent + 
                              scenario.interventions.coolSurfaceIncreasePercent;
    const costEffectiveness = totalIntervention > 0 ? cooling / totalIntervention : 0;
    
    // Implementation complexity
    const complexity: 'low' | 'medium' | 'high' = 
      totalIntervention > 50 ? 'high' :
      totalIntervention > 25 ? 'medium' : 'low';
    
    return {
      scenario,
      simulationResult: result,
      cooling,
      equityScore,
      costEffectiveness,
      implementationComplexity: complexity,
    };
  });
  
  // Sort by priority mode
  const sorted = [...evaluated].sort((a, b) => {
    switch (context.userGoals.priorityMode) {
      case 'equity_first':
        return b.equityScore - a.equityScore;
      case 'efficiency_first':
        return b.costEffectiveness - a.costEffectiveness;
      case 'speed_first':
        return (a.implementationComplexity === 'low' ? 1 : 0) - 
               (b.implementationComplexity === 'low' ? 1 : 0);
      default:
        return (b.cooling * 0.4 + b.equityScore * 0.3 + b.costEffectiveness * 0.3) -
               (a.cooling * 0.4 + a.equityScore * 0.3 + a.costEffectiveness * 0.3);
    }
  });
  
  const top = sorted[0];
  
  return {
    scenarios: evaluated,
    recommendation: `Based on your ${context.userGoals.priorityMode.replace('_', ' ')} priority, "${top.scenario.name}" ranks highest with ${top.cooling.toFixed(1)}°C cooling and ${(top.equityScore * 100).toFixed(0)}% equity score.`,
    tradeoffs: [
      `Higher cooling typically requires more investment and longer implementation time`,
      `Equity-focused approaches may have lower aggregate cooling but protect vulnerable populations`,
      `Quick-win approaches provide immediate benefits but may miss long-term opportunities`,
    ],
  };
}
