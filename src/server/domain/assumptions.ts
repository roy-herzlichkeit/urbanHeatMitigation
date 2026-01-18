/**
 * Scientific Assumptions Module
 * 
 * This module explicitly documents all scientific assumptions underlying
 * the Urban Heat Island simulation model. These assumptions define the
 * scope, validity, and limitations of the simulation results.
 * 
 * IMPORTANT: Users must understand these assumptions to correctly
 * interpret simulation outputs. Results are only valid within the
 * defined assumption boundaries.
 */

// ============================================================================
// TYPES
// ============================================================================

/**
 * Category of assumption
 */
export type AssumptionCategory =
  | 'meteorological'
  | 'temporal'
  | 'spatial'
  | 'physical'
  | 'intervention'
  | 'usage'
  | 'data_quality';

/**
 * Impact level on results if assumption is violated
 */
export type AssumptionImpact = 'low' | 'medium' | 'high' | 'critical';

/**
 * A scientific assumption with full documentation
 */
export interface ScientificAssumption {
  /** Unique identifier */
  readonly id: string;
  /** Category of assumption */
  readonly category: AssumptionCategory;
  /** Short title */
  readonly title: string;
  /** Detailed description */
  readonly description: string;
  /** Scientific or practical basis */
  readonly basis: string;
  /** What happens if this assumption is violated */
  readonly violationImpact: string;
  /** How much results change if assumption is wrong */
  readonly impactLevel: AssumptionImpact;
  /** Conditions under which assumption is valid */
  readonly validityConditions: ReadonlyArray<string>;
  /** Literature references */
  readonly references: ReadonlyArray<string>;
}

/**
 * Complete set of assumptions for the simulation
 */
export interface AssumptionSet {
  /** Version of this assumption set */
  readonly version: string;
  /** When assumptions were last reviewed */
  readonly lastReviewed: string;
  /** All assumptions organized by category */
  readonly assumptions: ReadonlyArray<ScientificAssumption>;
  /** Summary statistics */
  readonly summary: AssumptionSummary;
}

/**
 * Summary of assumptions
 */
export interface AssumptionSummary {
  readonly totalCount: number;
  readonly byCategory: Record<AssumptionCategory, number>;
  readonly byImpact: Record<AssumptionImpact, number>;
  readonly criticalAssumptions: ReadonlyArray<string>;
}

// ============================================================================
// METEOROLOGICAL ASSUMPTIONS
// ============================================================================

const METEOROLOGICAL_ASSUMPTIONS: ReadonlyArray<ScientificAssumption> = [
  {
    id: 'MET_001',
    category: 'meteorological',
    title: 'Clear-sky daytime conditions',
    description: 'Simulations assume clear or partly cloudy sky conditions with direct solar radiation. Cloud cover is assumed to be less than 30% during peak hours.',
    basis: 'Maximum UHI intensity occurs under clear-sky conditions when solar radiation and radiative cooling are unimpeded. Cloudy conditions reduce UHI by 40-60%.',
    violationImpact: 'Under overcast conditions, actual temperature reductions will be 40-60% lower than simulated.',
    impactLevel: 'high',
    validityConditions: [
      'Cloud cover < 30%',
      'No precipitation',
      'Daytime hours (sunrise to sunset)',
    ],
    references: [
      'Oke, T.R. (1982). The energetic basis of the urban heat island. Q.J.R. Meteorol. Soc.',
      'Runnalls, K.E. & Oke, T.R. (2000). Dynamics and controls of the near-surface heat island of Vancouver. Physical Geography.',
    ],
  },
  {
    id: 'MET_002',
    category: 'meteorological',
    title: 'Moderate wind speed conditions',
    description: 'Wind speeds are assumed to be in the range of 2-4 m/s, typical of urban boundary layer conditions.',
    basis: 'High wind speeds (>6 m/s) effectively mix the urban boundary layer, reducing UHI intensity. Calm conditions (<1 m/s) can increase UHI by 50%.',
    violationImpact: 'High winds will reduce actual temperature differences; calm conditions will increase them.',
    impactLevel: 'medium',
    validityConditions: [
      'Wind speed 2-4 m/s',
      'No extreme weather events',
      'Normal atmospheric stability',
    ],
    references: [
      'Morris, C.J.G. & Simmonds, I. (2000). Associations between varying magnitudes of the urban heat island and the synoptic climatology. Int. J. Climatol.',
    ],
  },
  {
    id: 'MET_003',
    category: 'meteorological',
    title: 'Empirical averages, not real-time weather',
    description: 'The model uses climatological averages and empirical coefficients, not real-time meteorological data or weather forecasts.',
    basis: 'Planning tools require stable, reproducible results based on typical conditions rather than day-to-day variability.',
    violationImpact: 'Actual temperatures on any given day may differ significantly from modeled values due to weather variability.',
    impactLevel: 'high',
    validityConditions: [
      'Used for planning and design purposes',
      'Interpreted as long-term average behavior',
      'Not used for weather-sensitive decisions',
    ],
    references: [
      'Stewart, I.D. (2011). A systematic review and scientific critique of methodology in modern urban heat island literature. Int. J. Climatol.',
    ],
  },
  {
    id: 'MET_004',
    category: 'meteorological',
    title: 'No extreme heat events',
    description: 'Model coefficients are calibrated for typical summer conditions, not extreme heat waves.',
    basis: 'During heat waves, UHI intensity can increase by 1-3°C due to anthropogenic heat and reduced evapotranspiration.',
    violationImpact: 'During heat waves, actual UHI may be 30-50% higher than simulated.',
    impactLevel: 'critical',
    validityConditions: [
      'Air temperature < 42°C',
      'No declared heat wave conditions',
      'Normal drought stress levels',
    ],
    references: [
      'Li, D. & Bou-Zeid, E. (2013). Synergistic interactions between urban heat islands and heat waves. Environ. Res. Lett.',
    ],
  },
];

// ============================================================================
// TEMPORAL ASSUMPTIONS
// ============================================================================

const TEMPORAL_ASSUMPTIONS: ReadonlyArray<ScientificAssumption> = [
  {
    id: 'TMP_001',
    category: 'temporal',
    title: 'Peak afternoon conditions',
    description: 'Results represent peak UHI conditions, typically occurring between 14:00-16:00 local time.',
    basis: 'Maximum surface and air temperature differences occur when solar radiation is at or near peak intensity.',
    violationImpact: 'Morning and evening temperatures show 30-50% lower UHI intensity; nighttime UHI can be higher in some cases.',
    impactLevel: 'medium',
    validityConditions: [
      'Time: 14:00-16:00 local',
      'Solar elevation > 45°',
      'Several hours after sunrise',
    ],
    references: [
      'Oke, T.R. et al. (2017). Urban Climates. Cambridge University Press.',
    ],
  },
  {
    id: 'TMP_002',
    category: 'temporal',
    title: 'Steady-state conditions assumed',
    description: 'Interventions are modeled at full maturity and effectiveness. No growth, aging, or seasonal variation is simulated.',
    basis: 'Trees take 10-20 years to reach full canopy; cool surfaces degrade over 5-10 years.',
    violationImpact: 'Newly planted trees provide only 20-40% of modeled cooling; aged surfaces may have 50% reduced effectiveness.',
    impactLevel: 'high',
    validityConditions: [
      'Trees at full maturity (10+ years)',
      'Cool surfaces properly maintained',
      'No recent construction disturbance',
    ],
    references: [
      'Nowak, D.J. et al. (2002). Brooklyn\'s urban forest. USDA Forest Service.',
      'Berdahl, P. & Bretz, S.E. (1997). Preliminary survey of the solar reflectance of cool roofing materials. Energy and Buildings.',
    ],
  },
  {
    id: 'TMP_003',
    category: 'temporal',
    title: 'Summer season baseline',
    description: 'Default coefficients are calibrated for summer (pre-monsoon) conditions when UHI is most intense.',
    basis: 'Summer has highest solar radiation, lowest precipitation, and maximum anthropogenic cooling loads.',
    violationImpact: 'Winter UHI is 40-60% lower; monsoon conditions reduce UHI by 50-70%.',
    impactLevel: 'medium',
    validityConditions: [
      'Season: April-June (pre-monsoon)',
      'Deciduous trees in full leaf',
      'Active air conditioning season',
    ],
    references: [
      'Imhoff, M.L. et al. (2010). Remote sensing of the urban heat island effect across biomes. Global Environ. Change.',
    ],
  },
];

// ============================================================================
// SPATIAL ASSUMPTIONS
// ============================================================================

const SPATIAL_ASSUMPTIONS: ReadonlyArray<ScientificAssumption> = [
  {
    id: 'SPA_001',
    category: 'spatial',
    title: 'Localized neighborhood-scale impact',
    description: 'Results represent area-averaged conditions at the neighborhood scale (100m-1km). Local hotspots and cool spots exist within zones.',
    basis: 'Urban climate varies at multiple scales. Micro-scale variations of 2-5°C can occur within a single city block.',
    violationImpact: 'Individual building or street-level temperatures may differ by ±2-5°C from zone averages.',
    impactLevel: 'medium',
    validityConditions: [
      'Spatial resolution: 100m-1km',
      'Results averaged over zone area',
      'Not for individual building analysis',
    ],
    references: [
      'Stewart, I.D. & Oke, T.R. (2012). Local Climate Zones for urban temperature studies. BAMS.',
    ],
  },
  {
    id: 'SPA_002',
    category: 'spatial',
    title: 'Horizontal homogeneity within zones',
    description: 'Each zone is assumed to have uniform land cover characteristics throughout its extent.',
    basis: 'Local Climate Zone classification requires >50% consistent land cover type.',
    violationImpact: 'Zones with mixed land use will show higher internal variability than predicted.',
    impactLevel: 'low',
    validityConditions: [
      'Land cover consistency >50%',
      'Uniform building typology',
      'Consistent vegetation distribution',
    ],
    references: [
      'Stewart, I.D. & Oke, T.R. (2012). Local Climate Zones. BAMS.',
    ],
  },
  {
    id: 'SPA_003',
    category: 'spatial',
    title: 'Air temperature at 2m height',
    description: 'All temperature values represent air temperature at standard meteorological height of 2 meters above ground.',
    basis: 'Standard reference height for weather observations and human thermal comfort.',
    violationImpact: 'Surface temperatures can be 10-30°C higher; elevated temperatures (building height) may differ by ±2°C.',
    impactLevel: 'low',
    validityConditions: [
      'Reference height: 2m above ground',
      'Open area measurements',
      'Not surface or building temperatures',
    ],
    references: [
      'WMO (2008). Guide to Meteorological Instruments and Methods of Observation.',
    ],
  },
];

// ============================================================================
// PHYSICAL ASSUMPTIONS
// ============================================================================

const PHYSICAL_ASSUMPTIONS: ReadonlyArray<ScientificAssumption> = [
  {
    id: 'PHY_001',
    category: 'physical',
    title: 'Linear response within intervention ranges',
    description: 'Temperature reduction is assumed proportional to intervention magnitude within specified ranges (0-50% canopy, 0-100% cool surface).',
    basis: 'Empirical studies show approximately linear relationships at moderate intervention levels.',
    violationImpact: 'Beyond specified ranges, diminishing returns reduce effectiveness by 20-40%.',
    impactLevel: 'medium',
    validityConditions: [
      'Tree canopy increase < 50%',
      'Cool surface increase < 100%',
      'Urban density index 0-1',
    ],
    references: [
      'Akbari, H. et al. (2016). Local climate change and urban heat island mitigation techniques. Solar Energy.',
    ],
  },
  {
    id: 'PHY_002',
    category: 'physical',
    title: 'Trees assumed healthy with adequate water',
    description: 'Evapotranspiration rates assume trees are healthy with adequate soil moisture and not drought-stressed.',
    basis: 'Drought stress can reduce tree cooling effectiveness by 30-60% due to stomatal closure.',
    violationImpact: 'Under drought conditions, tree cooling may be only 40-70% of modeled values.',
    impactLevel: 'high',
    validityConditions: [
      'Adequate irrigation or rainfall',
      'No severe drought conditions',
      'Trees not diseased or stressed',
    ],
    references: [
      'Rahman, M.A. et al. (2017). Within canopy temperature differences and cooling ability of Tilia cordata trees. Building and Environment.',
    ],
  },
  {
    id: 'PHY_003',
    category: 'physical',
    title: 'Cool surface albedo at design value',
    description: 'Cool surfaces are assumed to maintain their design albedo (0.6-0.7) without significant soiling or degradation.',
    basis: 'Surface soiling can reduce albedo by 10-20% within months; aging degrades albedo 5% per decade.',
    violationImpact: 'Poorly maintained surfaces may provide only 60-80% of modeled cooling.',
    impactLevel: 'medium',
    validityConditions: [
      'Surfaces clean and maintained',
      'No significant weathering',
      'Within 10 years of application',
    ],
    references: [
      'Levinson, R. & Akbari, H. (2010). Potential benefits of cool roofs on commercial buildings. Energy Policy.',
    ],
  },
];

// ============================================================================
// INTERVENTION ASSUMPTIONS
// ============================================================================

const INTERVENTION_ASSUMPTIONS: ReadonlyArray<ScientificAssumption> = [
  {
    id: 'INT_001',
    category: 'intervention',
    title: 'Uniform spatial distribution of interventions',
    description: 'Interventions are assumed to be evenly distributed throughout the zone, not clustered in specific areas.',
    basis: 'Clustered interventions provide localized cooling but may not affect zone-average temperatures as much.',
    violationImpact: 'Concentrated interventions will create local cool spots but smaller zone-wide effects.',
    impactLevel: 'medium',
    validityConditions: [
      'Interventions distributed across zone',
      'No large untreated areas',
      'Consistent implementation density',
    ],
    references: [
      'Zölch, T. et al. (2016). Using green infrastructure for urban climate-proofing. Landscape and Urban Planning.',
    ],
  },
  {
    id: 'INT_002',
    category: 'intervention',
    title: 'Synergy effects are conservative estimates',
    description: 'Combined intervention benefits (12% synergy bonus) are based on conservative estimates from limited studies.',
    basis: 'Synergies between interventions are complex and site-specific. Actual synergies may range from 5-25%.',
    violationImpact: 'Actual combined effects may be 5-15% different from modeled values.',
    impactLevel: 'low',
    validityConditions: [
      'Multiple intervention types combined',
      'Interventions spatially overlapping',
      'No counter-productive combinations',
    ],
    references: [
      'Norton, B.A. et al. (2015). Planning for cooler cities: A framework. Landscape and Urban Planning.',
    ],
  },
];

// ============================================================================
// USAGE ASSUMPTIONS
// ============================================================================

const USAGE_ASSUMPTIONS: ReadonlyArray<ScientificAssumption> = [
  {
    id: 'USE_001',
    category: 'usage',
    title: 'Intended for planning, not forecasting',
    description: 'This tool is designed for urban planning and policy evaluation, not for real-time weather forecasting or emergency response.',
    basis: 'Planning tools use simplified models suitable for comparing scenarios, not for predicting exact conditions.',
    violationImpact: 'Using results for weather-dependent decisions may lead to inappropriate actions.',
    impactLevel: 'critical',
    validityConditions: [
      'Used for long-term planning',
      'Scenario comparison purposes',
      'Not for real-time decisions',
    ],
    references: [
      'Mills, G. et al. (2010). Climate information for improved planning and management of mega cities. WMO.',
    ],
  },
  {
    id: 'USE_002',
    category: 'usage',
    title: 'Results are relative, not absolute',
    description: 'Temperature changes (deltas) are more reliable than absolute temperature predictions. Use for comparing scenarios.',
    basis: 'Empirical models are better at predicting relative changes than absolute values.',
    violationImpact: 'Absolute temperature predictions may have ±2-3°C error; relative comparisons are accurate to ±0.5°C.',
    impactLevel: 'medium',
    validityConditions: [
      'Focus on temperature differences',
      'Compare intervention scenarios',
      'Do not rely on absolute values',
    ],
    references: [
      'Grimmond, C.S.B. (2006). Progress in measuring and observing the urban atmosphere. Theor. Appl. Climatol.',
    ],
  },
  {
    id: 'USE_003',
    category: 'usage',
    title: 'Uncertainty bounds must be considered',
    description: 'All results include confidence intervals. Decisions should account for the full range of possible outcomes.',
    basis: 'Urban climate modeling has inherent uncertainties from data, parameters, and model structure.',
    violationImpact: 'Ignoring uncertainty may lead to over-confident decision making.',
    impactLevel: 'high',
    validityConditions: [
      'Use confidence intervals in decisions',
      'Plan for range of outcomes',
      'Apply safety factors as appropriate',
    ],
    references: [
      'Best, M.J. & Grimmond, C.S.B. (2015). Key conclusions of the first international urban land surface model comparison. BAMS.',
    ],
  },
];

// ============================================================================
// DATA QUALITY ASSUMPTIONS
// ============================================================================

const DATA_QUALITY_ASSUMPTIONS: ReadonlyArray<ScientificAssumption> = [
  {
    id: 'DAT_001',
    category: 'data_quality',
    title: 'Zone characteristics from authoritative sources',
    description: 'Land cover, building density, and other zone parameters are assumed to be from reliable, recent surveys.',
    basis: 'Outdated or inaccurate input data will propagate errors through the simulation.',
    violationImpact: 'Input data errors of ±10% can cause output errors of ±0.5°C.',
    impactLevel: 'medium',
    validityConditions: [
      'Data from authoritative sources',
      'Updated within last 5 years',
      'Verified against ground truth',
    ],
    references: [
      'Bechtel, B. et al. (2015). Mapping local climate zones for a worldwide database of the form and function of cities. ISPRS Int. J. Geo-Inf.',
    ],
  },
];

// ============================================================================
// COMPLETE ASSUMPTION SET
// ============================================================================

/**
 * All scientific assumptions combined
 */
const ALL_ASSUMPTIONS: ReadonlyArray<ScientificAssumption> = [
  ...METEOROLOGICAL_ASSUMPTIONS,
  ...TEMPORAL_ASSUMPTIONS,
  ...SPATIAL_ASSUMPTIONS,
  ...PHYSICAL_ASSUMPTIONS,
  ...INTERVENTION_ASSUMPTIONS,
  ...USAGE_ASSUMPTIONS,
  ...DATA_QUALITY_ASSUMPTIONS,
];

/**
 * Calculate assumption summary statistics
 */
function calculateSummary(assumptions: ReadonlyArray<ScientificAssumption>): AssumptionSummary {
  const byCategory: Record<AssumptionCategory, number> = {
    meteorological: 0,
    temporal: 0,
    spatial: 0,
    physical: 0,
    intervention: 0,
    usage: 0,
    data_quality: 0,
  };

  const byImpact: Record<AssumptionImpact, number> = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  };

  const criticalAssumptions: string[] = [];

  for (const assumption of assumptions) {
    byCategory[assumption.category]++;
    byImpact[assumption.impactLevel]++;
    
    if (assumption.impactLevel === 'critical') {
      criticalAssumptions.push(assumption.id);
    }
  }

  return {
    totalCount: assumptions.length,
    byCategory,
    byImpact,
    criticalAssumptions,
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

/**
 * Get the complete set of scientific assumptions
 */
export function getAssumptionSet(): AssumptionSet {
  return {
    version: '1.0.0',
    lastReviewed: '2026-01-15',
    assumptions: ALL_ASSUMPTIONS,
    summary: calculateSummary(ALL_ASSUMPTIONS),
  };
}

/**
 * Get assumptions filtered by category
 */
export function getAssumptionsByCategory(
  category: AssumptionCategory
): ReadonlyArray<ScientificAssumption> {
  return ALL_ASSUMPTIONS.filter((a) => a.category === category);
}

/**
 * Get assumptions filtered by impact level
 */
export function getAssumptionsByImpact(
  impact: AssumptionImpact
): ReadonlyArray<ScientificAssumption> {
  return ALL_ASSUMPTIONS.filter((a) => a.impactLevel === impact);
}

/**
 * Get critical assumptions that must be understood
 */
export function getCriticalAssumptions(): ReadonlyArray<ScientificAssumption> {
  return ALL_ASSUMPTIONS.filter((a) => a.impactLevel === 'critical');
}

/**
 * Get assumption by ID
 */
export function getAssumptionById(id: string): ScientificAssumption | undefined {
  return ALL_ASSUMPTIONS.find((a) => a.id === id);
}

/**
 * Check if a set of conditions satisfies assumption requirements
 */
export function validateConditions(
  assumptionId: string,
  conditions: Record<string, unknown>
): { valid: boolean; violations: ReadonlyArray<string> } {
  const assumption = getAssumptionById(assumptionId);
  if (!assumption) {
    return { valid: false, violations: [`Assumption ${assumptionId} not found`] };
  }

  // This is a simplified validation - in practice, you would have
  // more sophisticated condition checking
  const violations: string[] = [];
  
  // Example: Check cloud cover for MET_001
  if (assumptionId === 'MET_001' && conditions['cloudCover'] !== undefined) {
    if (typeof conditions['cloudCover'] === 'number' && conditions['cloudCover'] > 0.3) {
      violations.push('Cloud cover exceeds 30% threshold');
    }
  }

  return {
    valid: violations.length === 0,
    violations,
  };
}
