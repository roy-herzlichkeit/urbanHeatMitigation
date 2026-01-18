/**
 * ============================================================================
 * URBAN HEAT PLANNER - ETHICAL CONSIDERATIONS & RESPONSIBLE USE
 * ============================================================================
 * 
 * This document outlines the ethical framework governing the use of this
 * urban heat island simulation system. All users, developers, and decision-makers
 * must understand these considerations before using simulation outputs for
 * planning purposes.
 * 
 * DOCUMENT VERSION: 1.0.0
 * LAST UPDATED: January 2026
 * REVIEW CYCLE: Quarterly
 */

// ============================================================================
// 1. LIMITATIONS OF EMPIRICAL MODELS
// ============================================================================
/**
 * CRITICAL UNDERSTANDING: Model Limitations
 * 
 * This system employs empirical models derived from peer-reviewed research.
 * While these models represent our best current understanding of urban
 * thermal dynamics, users must acknowledge their inherent limitations:
 * 
 * A. GENERALIZATION FROM SPECIFIC STUDIES
 * ----------------------------------------
 * Empirical coefficients (e.g., tree cooling = 0.04°C per 1% canopy increase)
 * are derived from studies conducted in specific cities under specific conditions.
 * 
 * Key Studies Referenced:
 * - Bowler et al. (2010): Meta-analysis of 24 studies, mostly temperate climates
 * - Santamouris (2014): Cool surfaces research, primarily Mediterranean/arid
 * - Oke et al. (2017): Urban climatology, developed in North American cities
 * 
 * IMPLICATION: Coefficients may not accurately represent Bhubaneswar's unique
 * tropical climate, monsoon patterns, or urban morphology without local calibration.
 * 
 * B. SIMPLIFIED PHYSICS
 * ---------------------
 * Real urban thermal behavior involves complex interactions:
 * - Turbulent air mixing at varying scales
 * - Building canyon effects and street orientation
 * - Anthropogenic heat from vehicles, AC units, cooking
 * - Humidity effects on apparent temperature
 * - Wind speed and direction variations
 * 
 * This model uses simplified linear and logarithmic approximations that
 * cannot capture the full complexity of urban thermodynamics.
 * 
 * C. TEMPORAL LIMITATIONS
 * -----------------------
 * - Model outputs represent "typical" conditions, not extremes
 * - Climate change effects on baseline temperatures not fully modeled
 * - Long-term vegetation growth dynamics simplified
 * - Seasonal monsoon effects approximated
 * 
 * D. SPATIAL RESOLUTION
 * ---------------------
 * - Zone-level aggregation masks micro-climate variations
 * - Street-level differences not captured
 * - Building-specific thermal behavior generalized
 */

export const MODEL_LIMITATIONS = {
  coefficientSources: [
    {
      reference: 'Bowler et al. (2010)',
      applicability: 'Temperate climates, may underestimate tropical effects',
      confidence: 'moderate',
    },
    {
      reference: 'Santamouris (2014)',
      applicability: 'Mediterranean/arid, high solar radiation environments',
      confidence: 'moderate-high for cool surface interventions',
    },
    {
      reference: 'Oke et al. (2017)',
      applicability: 'General urban climatology principles',
      confidence: 'high for conceptual framework, moderate for specific values',
    },
  ],
  simplifications: [
    'Linear interpolation of non-linear thermal processes',
    'Steady-state assumption (ignores transient thermal mass effects)',
    'Homogeneous zone treatment (ignores micro-variations)',
    'Idealized intervention deployment (100% efficiency assumed)',
  ],
  notModeled: [
    'Anthropogenic heat from traffic and buildings',
    'Wind channeling effects in street canyons',
    'Cloud cover variations within city',
    'Air pollution effects on radiative transfer',
    'Groundwater cooling contributions',
  ],
} as const;

// ============================================================================
// 2. RISK OF MISUSE
// ============================================================================
/**
 * WARNING: Potential Misuse Scenarios
 * 
 * This tool is designed to SUPPORT urban planning decisions, not REPLACE
 * professional expertise. The following misuse scenarios must be avoided:
 * 
 * A. OVER-RELIANCE ON MODEL OUTPUTS
 * ---------------------------------
 * RISK: Using simulation results as definitive predictions
 * HARM: Infrastructure investments based on incorrect assumptions
 * MITIGATION: Always present results with confidence intervals and
 *            cross-validate with local measurements
 * 
 * B. SELECTIVE REPORTING
 * ----------------------
 * RISK: Cherry-picking favorable scenarios while ignoring uncertainties
 * HARM: Policy decisions based on incomplete information
 * MITIGATION: Always report full uncertainty range and alternative scenarios
 * 
 * C. EQUITY BLIND SPOTS
 * ---------------------
 * RISK: Interventions optimized for temperature reduction may neglect
 *       which communities bear the highest heat burden
 * HARM: Climate interventions could worsen existing inequities if
 *       resources flow to wealthier areas with more influence
 * MITIGATION: Explicitly incorporate vulnerability indices and
 *            prioritize underserved communities with high heat exposure
 * 
 * D. POLITICAL WEAPONIZATION
 * --------------------------
 * RISK: Using model outputs to justify predetermined conclusions
 * HARM: Erosion of scientific credibility in planning processes
 * MITIGATION: Maintain transparent methodology, open-source code,
 *            and independent review of significant decisions
 * 
 * E. DISPLACEMENT CONCERNS
 * ------------------------
 * RISK: Green interventions can trigger "green gentrification"
 * HARM: Lower-income residents displaced from improved neighborhoods
 * MITIGATION: Pair thermal interventions with housing protections
 *            and community ownership models
 */

export const MISUSE_WARNINGS = {
  critical: [
    {
      scenario: 'Treating model outputs as ground truth',
      consequence: 'Over-investment in ineffective interventions',
      prevention: 'Always validate with local thermal measurements',
    },
    {
      scenario: 'Ignoring equity dimensions',
      consequence: 'Worsening climate justice disparities',
      prevention: 'Explicitly weight vulnerable population impact',
    },
  ],
  moderate: [
    {
      scenario: 'Extrapolating beyond model scope',
      consequence: 'Invalid predictions for extreme scenarios',
      prevention: 'Respect input bounds and model assumptions',
    },
    {
      scenario: 'Single-metric optimization',
      consequence: 'Neglecting co-benefits and trade-offs',
      prevention: 'Use multi-criteria decision analysis',
    },
  ],
  procedural: [
    {
      scenario: 'Skipping community engagement',
      consequence: 'Plans that don\'t reflect local priorities',
      prevention: 'Integrate participatory planning processes',
    },
    {
      scenario: 'Insufficient documentation',
      consequence: 'Loss of institutional knowledge',
      prevention: 'Maintain complete audit trail of decisions',
    },
  ],
} as const;

// ============================================================================
// 3. IMPORTANCE OF HUMAN OVERSIGHT
// ============================================================================
/**
 * PRINCIPLE: Human-in-the-Loop Decision Making
 * 
 * This system is a DECISION SUPPORT TOOL, not a decision-making system.
 * Critical planning decisions must always involve:
 * 
 * A. EXPERT REVIEW
 * ----------------
 * Required Expertise:
 * - Urban climatologists: Validate thermal modeling assumptions
 * - Urban planners: Assess implementation feasibility
 * - Public health officials: Evaluate health impact projections
 * - Civil engineers: Review infrastructure requirements
 * - Community representatives: Ensure local relevance
 * 
 * B. LOCAL KNOWLEDGE INTEGRATION
 * ------------------------------
 * Models cannot capture:
 * - Historical land use patterns and community attachments
 * - Informal economic activities affected by interventions
 * - Cultural significance of spaces and landscapes
 * - Local political and social dynamics
 * 
 * C. ITERATIVE VALIDATION
 * -----------------------
 * Before scaling interventions:
 * 1. Pilot small-scale implementations
 * 2. Measure actual thermal performance
 * 3. Adjust model coefficients based on local data
 * 4. Re-run scenarios with calibrated parameters
 * 5. Scale successful approaches
 * 
 * D. ONGOING MONITORING
 * ---------------------
 * Post-implementation requirements:
 * - Install temperature monitoring stations
 * - Track intervention degradation over time
 * - Update model with actual performance data
 * - Publish monitoring results for peer review
 */

export const HUMAN_OVERSIGHT_REQUIREMENTS = {
  mandatoryReviews: [
    {
      stage: 'Model Configuration',
      reviewer: 'Urban Climatologist',
      scope: 'Validate empirical coefficients for local conditions',
    },
    {
      stage: 'Scenario Development',
      reviewer: 'Urban Planning Committee',
      scope: 'Ensure scenarios align with city development plans',
    },
    {
      stage: 'Impact Assessment',
      reviewer: 'Public Health Authority',
      scope: 'Verify health benefit calculations',
    },
    {
      stage: 'Implementation Planning',
      reviewer: 'Engineering Department',
      scope: 'Assess technical feasibility and costs',
    },
    {
      stage: 'Community Review',
      reviewer: 'Ward Representatives',
      scope: 'Gather local knowledge and consent',
    },
  ],
  escalationTriggers: [
    'Predicted temperature changes exceed 5°C',
    'Intervention affects more than 10,000 residents',
    'Estimated cost exceeds ₹100 Crore',
    'Model confidence falls below "moderate"',
    'Community stakeholders raise concerns',
  ],
  documentationRequirements: [
    'Complete audit trail of all model runs',
    'Record of all human review decisions',
    'Justification for coefficient modifications',
    'Community consultation meeting minutes',
    'Dissenting opinions and how addressed',
  ],
} as const;

// ============================================================================
// 4. NON-PREDICTIVE NATURE OF THE TOOL
// ============================================================================
/**
 * FUNDAMENTAL DISCLAIMER: This Tool Does Not Predict the Future
 * 
 * This simulation system provides SCENARIO ANALYSIS, not PREDICTIONS.
 * The distinction is critical:
 * 
 * PREDICTION: "If you plant trees, temperatures WILL decrease by 2.3°C"
 * SCENARIO: "IF certain assumptions hold, AND interventions are implemented
 *            as modeled, THEN our model estimates a potential decrease of
 *            approximately 2.3°C (±0.8°C, 68% confidence)"
 * 
 * A. UNCERTAINTY ACKNOWLEDGMENT
 * -----------------------------
 * All outputs include:
 * - Point estimate (most likely value)
 * - Confidence band (range of plausible values)
 * - Confidence level (low/medium/high)
 * - Key assumptions that underpin the estimate
 * 
 * B. SCENARIO ≠ PREDICTION
 * ------------------------
 * Scenarios are "what-if" explorations:
 * - "What if we increase tree canopy by 30%?"
 * - "What if we adopt cool roofs on 50% of buildings?"
 * - "What if we combine multiple interventions?"
 * 
 * These are NOT forecasts of what WILL happen, but structured explorations
 * of what COULD happen under specific assumptions.
 * 
 * C. MODEL VALIDITY BOUNDARIES
 * ----------------------------
 * The model is considered reasonably valid only when:
 * - Input parameters fall within calibrated ranges
 * - Baseline climate conditions are similar to historical norms
 * - Interventions are implemented as specified
 * - No major external disruptions (e.g., volcanic eruptions, major fires)
 * 
 * D. COMMUNICATING TO NON-TECHNICAL AUDIENCES
 * -------------------------------------------
 * When presenting to policymakers or public:
 * 
 * DO SAY:
 * - "The model suggests..."
 * - "Under these assumptions, we estimate..."
 * - "Our analysis indicates a potential range of..."
 * - "Further validation is needed to confirm..."
 * 
 * DO NOT SAY:
 * - "The model predicts..."
 * - "Temperatures WILL decrease by..."
 * - "This intervention WILL save lives..."
 * - "Our system has determined..."
 */

export const NON_PREDICTIVE_FRAMEWORK = {
  terminology: {
    preferred: [
      'estimate',
      'scenario analysis',
      'potential outcome',
      'modeled result',
      'indicative value',
      'approximate range',
      'conditional projection',
    ],
    avoid: [
      'predict',
      'forecast',
      'certain',
      'will definitely',
      'guaranteed',
      'proven to',
      'AI-determined',
    ],
  },
  requiredQualifiers: [
    'Subject to local validation',
    'Based on empirical studies from similar contexts',
    'Assumes ideal implementation conditions',
    'Confidence interval: ±X°C',
    'Key assumptions: [list]',
  ],
  validityBoundaries: {
    treeCanopy: { min: 0, max: 60, unit: '%', note: 'Beyond 60% rarely achievable in urban areas' },
    coolRoof: { min: 0, max: 100, unit: '%', note: 'Full adoption theoretical maximum' },
    greenSpace: { min: 0, max: 40, unit: '%', note: 'Space constraints in dense cities' },
    baselineTemp: { min: 25, max: 48, unit: '°C', note: 'Outside range, model not validated' },
  },
  uncertaintySources: [
    { source: 'Empirical coefficients', contribution: '40-50%', reducible: true },
    { source: 'Local climate variability', contribution: '20-30%', reducible: true },
    { source: 'Implementation fidelity', contribution: '15-25%', reducible: true },
    { source: 'Measurement uncertainty', contribution: '5-10%', reducible: true },
    { source: 'Inherent randomness', contribution: '5-10%', reducible: false },
  ],
} as const;

// ============================================================================
// 5. RESPONSIBLE DEVELOPMENT PRACTICES
// ============================================================================
/**
 * COMMITMENT: Building Trustworthy Urban Planning Tools
 * 
 * This project adheres to responsible AI/ML development principles:
 * 
 * A. TRANSPARENCY
 * ---------------
 * - Open-source codebase
 * - Documented algorithms with literature citations
 * - Visible coefficients (no black-box models)
 * - Public methodology documentation
 * 
 * B. REPRODUCIBILITY
 * ------------------
 * - Deterministic simulations (same input = same output)
 * - Version-controlled empirical constants
 * - Documented random seeds where stochastic methods used
 * - Complete dependency specifications
 * 
 * C. ACCOUNTABILITY
 * -----------------
 * - Clear ownership of model components
 * - Change log for all coefficient updates
 * - Attribution of data sources
 * - Designated point of contact for questions
 * 
 * D. INCLUSIVITY
 * --------------
 * - Accessibility considerations in UI
 * - Multi-language support planned
 * - Low-bandwidth operation mode
 * - Open data formats for interoperability
 * 
 * E. CONTINUOUS IMPROVEMENT
 * -------------------------
 * - Regular model validation against measurements
 * - Incorporation of new research findings
 * - User feedback integration
 * - Periodic ethical review
 */

export const RESPONSIBLE_DEVELOPMENT = {
  transparencyMeasures: [
    'Open-source MIT license',
    'All empirical constants documented with citations',
    'No proprietary algorithms',
    'Public API for independent verification',
  ],
  reproducibilityGuarantees: [
    'Deterministic pure functions',
    'Versioned coefficient sets',
    'Containerized deployment for consistency',
    'Automated regression testing',
  ],
  accountabilityStructure: {
    modelOwner: 'Technical Lead',
    ethicsReviewer: 'Designated Ethics Officer',
    updateAuthority: 'Scientific Advisory Board',
    publicContact: 'project-ethics@example.org',
  },
  reviewSchedule: {
    technical: 'Monthly',
    ethical: 'Quarterly',
    community: 'Bi-annually',
    comprehensive: 'Annually',
  },
} as const;

// ============================================================================
// 6. ACKNOWLEDGMENT REQUIREMENT
// ============================================================================
/**
 * USAGE REQUIREMENT: Informed Consent
 * 
 * Before using this system for any planning purposes, users must acknowledge
 * understanding of these ethical considerations. This acknowledgment should
 * be documented and retained.
 */

export interface EthicalAcknowledgment {
  readonly userId: string;
  readonly timestamp: Date;
  readonly acknowledgedItems: {
    modelLimitations: boolean;
    misuseRisks: boolean;
    humanOversight: boolean;
    nonPredictiveNature: boolean;
    responsibleUse: boolean;
  };
  readonly signature?: string;
}

export function generateEthicalAcknowledgmentPrompt(): string {
  return `
URBAN HEAT PLANNER - ETHICAL USE ACKNOWLEDGMENT

Before proceeding, please confirm your understanding of the following:

1. MODEL LIMITATIONS
   I understand that this tool uses empirical models with inherent limitations
   and that results should be validated with local measurements.

2. RISK OF MISUSE
   I will not use model outputs as definitive predictions and will consider
   equity implications of all planning decisions.

3. HUMAN OVERSIGHT
   I acknowledge that this is a decision support tool and that all significant
   planning decisions require expert human review and community engagement.

4. NON-PREDICTIVE NATURE
   I understand that model outputs are scenario analyses, not predictions,
   and will communicate results with appropriate uncertainty qualifications.

5. RESPONSIBLE USE
   I commit to transparent, accountable use of this tool and will report
   any concerns about model behavior or outputs.

By proceeding, you acknowledge understanding and acceptance of these principles.
`;
}

export function validateAcknowledgment(ack: EthicalAcknowledgment): boolean {
  return (
    ack.acknowledgedItems.modelLimitations &&
    ack.acknowledgedItems.misuseRisks &&
    ack.acknowledgedItems.humanOversight &&
    ack.acknowledgedItems.nonPredictiveNature &&
    ack.acknowledgedItems.responsibleUse
  );
}

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type ModelLimitation = typeof MODEL_LIMITATIONS;
export type MisuseWarning = typeof MISUSE_WARNINGS;
export type OversightRequirement = typeof HUMAN_OVERSIGHT_REQUIREMENTS;
export type NonPredictiveFramework = typeof NON_PREDICTIVE_FRAMEWORK;
export type ResponsibleDevelopment = typeof RESPONSIBLE_DEVELOPMENT;
