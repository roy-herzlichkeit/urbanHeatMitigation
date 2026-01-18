/**
 * Scenario Engine - Predefined Urban Heat Mitigation Scenarios
 * 
 * ============================================================================
 * DESIGN PRINCIPLES
 * ============================================================================
 * 
 * 1. COMPOSABILITY: Scenarios can be mixed and layered
 * 2. REUSABILITY: Same scenario definitions work across cities
 * 3. TRANSPARENCY: Every parameter is documented and tunable
 * 4. DEMO-READY: Instant scenario switching for presentations
 * 
 * ============================================================================
 * EXTENSION POINT: Adding New Scenarios
 * ============================================================================
 * 
 * To add a new scenario:
 * 1. Add a new key to ScenarioId type
 * 2. Add definition to PREDEFINED_SCENARIOS
 * 3. Optionally add to scenario combinator functions
 * 
 * Example:
 *   'nature_based_solution': {
 *     name: 'Nature-Based Solution',
 *     interventions: { treeCanopyIncrease: 30, wetlandRestoration: 15 },
 *     ...
 *   }
 */

import type { SimulationInput } from '../types/simulation-core';

// ============================================================================
// SCENARIO TYPES
// ============================================================================

/**
 * Predefined scenario identifiers
 * 
 * EXTENSION POINT: Add new scenario IDs here
 */
export type ScenarioId = 
  | 'business_as_usual'
  | 'green_expansion'
  | 'cool_surface_policy'
  | 'extreme_heat_response'
  | 'balanced_approach'
  | 'custom';

/**
 * Intervention parameters that can be adjusted
 */
export interface InterventionParameters {
  /** Tree canopy coverage increase (percentage points) */
  readonly treeCanopyIncreasePercent: number;
  
  /** Cool/reflective surface increase (percentage points) */
  readonly coolSurfaceIncreasePercent: number;
  
  /** Green space/parks increase (percentage points) */
  readonly greenSpaceIncreasePercent: number;
  
  /** Green roof adoption rate (percentage of eligible buildings) */
  readonly greenRoofAdoptionPercent: number;
  
  /** Cool pavement coverage (percentage of roads/parking) */
  readonly coolPavementPercent: number;
  
  /** Water feature/blue infrastructure increase (percentage points) */
  readonly blueInfrastructurePercent: number;
}

/**
 * Implementation timeline
 */
export interface ImplementationTimeline {
  /** Years until interventions reach full effectiveness */
  readonly yearsToFullEffect: number;
  
  /** Phasing description */
  readonly phases: ReadonlyArray<{
    readonly name: string;
    readonly yearStart: number;
    readonly yearEnd: number;
    readonly completionPercent: number;
  }>;
}

/**
 * Cost estimate range
 */
export interface CostEstimate {
  /** Low estimate in local currency (per hectare) */
  readonly lowPerHectare: number;
  
  /** High estimate in local currency (per hectare) */
  readonly highPerHectare: number;
  
  /** Currency code */
  readonly currency: string;
  
  /** Annual maintenance as percentage of capital cost */
  readonly annualMaintenancePercent: number;
}

/**
 * Complete scenario definition
 */
export interface ScenarioDefinition {
  /** Unique identifier */
  readonly id: ScenarioId;
  
  /** Human-readable name */
  readonly name: string;
  
  /** Description for UI display */
  readonly description: string;
  
  /** Detailed explanation for policymakers */
  readonly policyContext: string;
  
  /** Intervention parameters */
  readonly interventions: InterventionParameters;
  
  /** Implementation timeline */
  readonly timeline: ImplementationTimeline;
  
  /** Cost estimates */
  readonly costEstimate: CostEstimate;
  
  /** Key assumptions */
  readonly assumptions: ReadonlyArray<string>;
  
  /** Data sources / references */
  readonly references: ReadonlyArray<string>;
  
  /** Tags for filtering */
  readonly tags: ReadonlyArray<string>;
  
  /** Priority zones (if scenario targets specific area types) */
  readonly priorityZoneTypes?: ReadonlyArray<string>;
}

// ============================================================================
// PREDEFINED SCENARIOS
// ============================================================================

/**
 * Business As Usual - No additional interventions
 * 
 * Use this as the baseline for comparison.
 */
const BUSINESS_AS_USUAL: ScenarioDefinition = {
  id: 'business_as_usual',
  name: 'Business As Usual',
  description: 'Current trajectory with no additional heat mitigation interventions.',
  policyContext: `
    This scenario represents the status quo - continuing current policies without 
    new heat mitigation investments. It serves as the baseline against which all 
    other scenarios are compared. Expected outcome: UHI intensity remains constant 
    or increases slightly due to continued urbanization.
  `.trim(),
  interventions: {
    treeCanopyIncreasePercent: 0,
    coolSurfaceIncreasePercent: 0,
    greenSpaceIncreasePercent: 0,
    greenRoofAdoptionPercent: 0,
    coolPavementPercent: 0,
    blueInfrastructurePercent: 0,
  },
  timeline: {
    yearsToFullEffect: 0,
    phases: [],
  },
  costEstimate: {
    lowPerHectare: 0,
    highPerHectare: 0,
    currency: 'INR',
    annualMaintenancePercent: 0,
  },
  assumptions: [
    'Current tree canopy maintained (no net loss)',
    'No major new development that increases impervious surfaces',
    'Climate change effects excluded from this projection',
  ],
  references: [
    'Current city master plan',
    'Status quo baseline measurements',
  ],
  tags: ['baseline', 'comparison', 'no-action'],
};

/**
 * Green Expansion - Aggressive urban greening
 * 
 * Focus on trees, parks, and vegetation.
 */
const GREEN_EXPANSION: ScenarioDefinition = {
  id: 'green_expansion',
  name: 'Green Expansion',
  description: 'Aggressive urban greening with focus on tree planting and park expansion.',
  policyContext: `
    This scenario prioritizes nature-based solutions through extensive tree planting, 
    park creation, and green corridor development. It aligns with urban forest 
    initiatives and provides co-benefits including air quality improvement, 
    stormwater management, and biodiversity enhancement. Best suited for cities 
    with available land and long-term planning horizons.
  `.trim(),
  interventions: {
    treeCanopyIncreasePercent: 25,
    coolSurfaceIncreasePercent: 5,
    greenSpaceIncreasePercent: 15,
    greenRoofAdoptionPercent: 10,
    coolPavementPercent: 0,
    blueInfrastructurePercent: 5,
  },
  timeline: {
    yearsToFullEffect: 15,
    phases: [
      { name: 'Quick Wins', yearStart: 0, yearEnd: 2, completionPercent: 15 },
      { name: 'Foundation', yearStart: 2, yearEnd: 5, completionPercent: 40 },
      { name: 'Expansion', yearStart: 5, yearEnd: 10, completionPercent: 75 },
      { name: 'Maturation', yearStart: 10, yearEnd: 15, completionPercent: 100 },
    ],
  },
  costEstimate: {
    lowPerHectare: 500000,
    highPerHectare: 1500000,
    currency: 'INR',
    annualMaintenancePercent: 8,
  },
  assumptions: [
    'Mature trees achieve full canopy in 15 years',
    'Tree survival rate of 85% with proper maintenance',
    'Water availability for irrigation during establishment',
    'Community support for green space expansion',
  ],
  references: [
    'Bowler et al. (2010) - Urban greening cooling effects',
    'Ziter et al. (2019) - Tree canopy and temperature',
    'Singapore Green Plan 2030',
  ],
  tags: ['nature-based', 'trees', 'parks', 'long-term', 'co-benefits'],
  priorityZoneTypes: ['residential', 'mixed_use', 'institutional'],
};

/**
 * Cool Surface Policy - Focus on reflective materials
 * 
 * Roofs, pavements, and building surfaces.
 */
const COOL_SURFACE_POLICY: ScenarioDefinition = {
  id: 'cool_surface_policy',
  name: 'Cool Surface Policy',
  description: 'Mandate cool roofs and reflective surfaces on buildings and infrastructure.',
  policyContext: `
    This scenario focuses on increasing urban albedo through cool roofs, reflective 
    pavements, and light-colored building surfaces. It can be implemented relatively 
    quickly through building codes and incentive programs. Best suited for cities 
    with limited green space but high roof/pavement coverage. Provides immediate 
    cooling benefits but fewer co-benefits than green approaches.
  `.trim(),
  interventions: {
    treeCanopyIncreasePercent: 5,
    coolSurfaceIncreasePercent: 35,
    greenSpaceIncreasePercent: 0,
    greenRoofAdoptionPercent: 25,
    coolPavementPercent: 30,
    blueInfrastructurePercent: 0,
  },
  timeline: {
    yearsToFullEffect: 8,
    phases: [
      { name: 'Policy Adoption', yearStart: 0, yearEnd: 1, completionPercent: 10 },
      { name: 'Public Buildings', yearStart: 1, yearEnd: 3, completionPercent: 35 },
      { name: 'Commercial Rollout', yearStart: 3, yearEnd: 5, completionPercent: 65 },
      { name: 'Residential Adoption', yearStart: 5, yearEnd: 8, completionPercent: 100 },
    ],
  },
  costEstimate: {
    lowPerHectare: 300000,
    highPerHectare: 800000,
    currency: 'INR',
    annualMaintenancePercent: 3,
  },
  assumptions: [
    'Cool roof coatings last 10-15 years before reapplication',
    'Building owners comply with new code requirements',
    'Cool pavements maintain albedo with regular cleaning',
    'Initial higher costs offset by energy savings',
  ],
  references: [
    'Santamouris (2014) - Cool roof effectiveness',
    'Akbari et al. (2001) - Cool pavements study',
    'Los Angeles Cool Roofs Ordinance',
  ],
  tags: ['infrastructure', 'quick-win', 'policy', 'albedo', 'energy-savings'],
  priorityZoneTypes: ['commercial', 'industrial', 'high_density_residential'],
};

/**
 * Extreme Heat Response - Emergency preparedness
 * 
 * Comprehensive approach for cities facing heat emergencies.
 */
const EXTREME_HEAT_RESPONSE: ScenarioDefinition = {
  id: 'extreme_heat_response',
  name: 'Extreme Heat Response',
  description: 'Comprehensive intervention combining all strategies for maximum cooling.',
  policyContext: `
    This scenario represents an aggressive, all-hands approach for cities facing 
    severe heat emergencies or projecting dangerous temperature increases. It 
    combines green and cool surface strategies with blue infrastructure. While 
    most expensive, it provides the maximum possible cooling and is appropriate 
    when public health risks justify urgent action.
  `.trim(),
  interventions: {
    treeCanopyIncreasePercent: 20,
    coolSurfaceIncreasePercent: 30,
    greenSpaceIncreasePercent: 10,
    greenRoofAdoptionPercent: 35,
    coolPavementPercent: 25,
    blueInfrastructurePercent: 10,
  },
  timeline: {
    yearsToFullEffect: 12,
    phases: [
      { name: 'Emergency Measures', yearStart: 0, yearEnd: 1, completionPercent: 20 },
      { name: 'Infrastructure Phase', yearStart: 1, yearEnd: 4, completionPercent: 50 },
      { name: 'Green Phase', yearStart: 4, yearEnd: 8, completionPercent: 80 },
      { name: 'Completion', yearStart: 8, yearEnd: 12, completionPercent: 100 },
    ],
  },
  costEstimate: {
    lowPerHectare: 1200000,
    highPerHectare: 3000000,
    currency: 'INR',
    annualMaintenancePercent: 6,
  },
  assumptions: [
    'Sustained political will and budget commitment',
    'Coordinated implementation across departments',
    'Community acceptance of rapid changes',
    'Climate emergency declaration in effect',
  ],
  references: [
    'IPCC Heat Action Guidelines',
    'World Bank Urban Heat Island Mitigation Strategies',
    'Singapore, Melbourne, and Phoenix heat action plans',
  ],
  tags: ['comprehensive', 'emergency', 'maximum-cooling', 'expensive', 'urgent'],
};

/**
 * Balanced Approach - Moderate investment across strategies
 */
const BALANCED_APPROACH: ScenarioDefinition = {
  id: 'balanced_approach',
  name: 'Balanced Approach',
  description: 'Moderate investment across green and cool surface strategies.',
  policyContext: `
    This scenario represents a pragmatic middle path, balancing cost, timeline, 
    and effectiveness. It combines moderate tree planting with cool surface 
    requirements, providing meaningful cooling without the high cost or long 
    timeline of more aggressive scenarios. Suitable for cities with moderate 
    budgets seeking steady progress.
  `.trim(),
  interventions: {
    treeCanopyIncreasePercent: 12,
    coolSurfaceIncreasePercent: 15,
    greenSpaceIncreasePercent: 5,
    greenRoofAdoptionPercent: 15,
    coolPavementPercent: 10,
    blueInfrastructurePercent: 3,
  },
  timeline: {
    yearsToFullEffect: 10,
    phases: [
      { name: 'Launch', yearStart: 0, yearEnd: 2, completionPercent: 20 },
      { name: 'Scale Up', yearStart: 2, yearEnd: 5, completionPercent: 55 },
      { name: 'Consolidation', yearStart: 5, yearEnd: 10, completionPercent: 100 },
    ],
  },
  costEstimate: {
    lowPerHectare: 400000,
    highPerHectare: 1000000,
    currency: 'INR',
    annualMaintenancePercent: 5,
  },
  assumptions: [
    'Consistent annual budget allocation',
    'Gradual building code updates',
    'Mix of public and private investment',
  ],
  references: [
    'C40 Cities Heat Action Guidelines',
    'Indian Smart Cities Mission',
  ],
  tags: ['moderate', 'balanced', 'pragmatic', 'steady-progress'],
};

// ============================================================================
// SCENARIO REGISTRY
// ============================================================================

/**
 * All predefined scenarios
 * 
 * EXTENSION POINT: Add new scenarios to this record
 */
export const PREDEFINED_SCENARIOS: Record<Exclude<ScenarioId, 'custom'>, ScenarioDefinition> = {
  business_as_usual: BUSINESS_AS_USUAL,
  green_expansion: GREEN_EXPANSION,
  cool_surface_policy: COOL_SURFACE_POLICY,
  extreme_heat_response: EXTREME_HEAT_RESPONSE,
  balanced_approach: BALANCED_APPROACH,
};

// ============================================================================
// SCENARIO ENGINE FUNCTIONS
// ============================================================================

/**
 * Get a predefined scenario by ID
 */
export function getScenario(id: ScenarioId): ScenarioDefinition | null {
  if (id === 'custom') return null;
  return PREDEFINED_SCENARIOS[id] ?? null;
}

/**
 * Get all available scenarios
 */
export function getAllScenarios(): ReadonlyArray<ScenarioDefinition> {
  return Object.values(PREDEFINED_SCENARIOS);
}

/**
 * Get scenarios by tag
 */
export function getScenariosByTag(tag: string): ReadonlyArray<ScenarioDefinition> {
  return Object.values(PREDEFINED_SCENARIOS).filter(s => s.tags.includes(tag));
}

/**
 * Convert scenario to simulation input
 */
export function scenarioToSimulationInput(
  scenario: ScenarioDefinition,
  baselineInput: Omit<SimulationInput, 'treeCanopyIncreasePercent' | 'coolSurfaceIncreasePercent'>
): SimulationInput {
  return {
    ...baselineInput,
    treeCanopyIncreasePercent: scenario.interventions.treeCanopyIncreasePercent,
    coolSurfaceIncreasePercent: scenario.interventions.coolSurfaceIncreasePercent,
  };
}

/**
 * Create a custom scenario by modifying interventions
 */
export function createCustomScenario(
  name: string,
  description: string,
  interventions: Partial<InterventionParameters>,
  baseScenario?: ScenarioId
): ScenarioDefinition {
  const base = baseScenario && baseScenario !== 'custom' 
    ? PREDEFINED_SCENARIOS[baseScenario] 
    : BALANCED_APPROACH;
  
  return {
    ...base,
    id: 'custom',
    name,
    description,
    interventions: {
      ...base.interventions,
      ...interventions,
    },
    tags: [...base.tags, 'custom'],
  };
}

/**
 * Compose multiple scenarios (average their interventions)
 * 
 * Useful for creating hybrid approaches.
 */
export function composeScenarios(
  scenarios: ReadonlyArray<ScenarioDefinition>,
  weights?: ReadonlyArray<number>
): ScenarioDefinition {
  if (scenarios.length === 0) {
    return BUSINESS_AS_USUAL;
  }
  
  const effectiveWeights = weights ?? scenarios.map(() => 1 / scenarios.length);
  const totalWeight = effectiveWeights.reduce((sum, w) => sum + w, 0);
  const normalizedWeights = effectiveWeights.map(w => w / totalWeight);
  
  const composedInterventions: InterventionParameters = {
    treeCanopyIncreasePercent: scenarios.reduce(
      (sum, s, i) => sum + s.interventions.treeCanopyIncreasePercent * normalizedWeights[i], 0
    ),
    coolSurfaceIncreasePercent: scenarios.reduce(
      (sum, s, i) => sum + s.interventions.coolSurfaceIncreasePercent * normalizedWeights[i], 0
    ),
    greenSpaceIncreasePercent: scenarios.reduce(
      (sum, s, i) => sum + s.interventions.greenSpaceIncreasePercent * normalizedWeights[i], 0
    ),
    greenRoofAdoptionPercent: scenarios.reduce(
      (sum, s, i) => sum + s.interventions.greenRoofAdoptionPercent * normalizedWeights[i], 0
    ),
    coolPavementPercent: scenarios.reduce(
      (sum, s, i) => sum + s.interventions.coolPavementPercent * normalizedWeights[i], 0
    ),
    blueInfrastructurePercent: scenarios.reduce(
      (sum, s, i) => sum + s.interventions.blueInfrastructurePercent * normalizedWeights[i], 0
    ),
  };
  
  return {
    id: 'custom',
    name: `Composed: ${scenarios.map(s => s.name).join(' + ')}`,
    description: `Weighted combination of ${scenarios.length} scenarios`,
    policyContext: 'Custom composed scenario combining multiple approaches.',
    interventions: composedInterventions,
    timeline: {
      yearsToFullEffect: Math.max(...scenarios.map(s => s.timeline.yearsToFullEffect)),
      phases: [],
    },
    costEstimate: {
      lowPerHectare: scenarios.reduce(
        (sum, s, i) => sum + s.costEstimate.lowPerHectare * normalizedWeights[i], 0
      ),
      highPerHectare: scenarios.reduce(
        (sum, s, i) => sum + s.costEstimate.highPerHectare * normalizedWeights[i], 0
      ),
      currency: 'INR',
      annualMaintenancePercent: scenarios.reduce(
        (sum, s, i) => sum + s.costEstimate.annualMaintenancePercent * normalizedWeights[i], 0
      ),
    },
    assumptions: [...new Set(scenarios.flatMap(s => s.assumptions))],
    references: [...new Set(scenarios.flatMap(s => s.references))],
    tags: ['composed', 'custom', ...new Set(scenarios.flatMap(s => s.tags))],
  };
}

/**
 * Scale a scenario's interventions by a factor
 * 
 * Useful for creating "ambitious" or "conservative" variants.
 */
export function scaleScenario(
  scenario: ScenarioDefinition,
  scaleFactor: number,
  newName?: string
): ScenarioDefinition {
  const clamp = (val: number) => Math.min(100, Math.max(0, val * scaleFactor));
  
  return {
    ...scenario,
    id: 'custom',
    name: newName ?? `${scenario.name} (${scaleFactor > 1 ? 'Ambitious' : 'Conservative'})`,
    interventions: {
      treeCanopyIncreasePercent: clamp(scenario.interventions.treeCanopyIncreasePercent),
      coolSurfaceIncreasePercent: clamp(scenario.interventions.coolSurfaceIncreasePercent),
      greenSpaceIncreasePercent: clamp(scenario.interventions.greenSpaceIncreasePercent),
      greenRoofAdoptionPercent: clamp(scenario.interventions.greenRoofAdoptionPercent),
      coolPavementPercent: clamp(scenario.interventions.coolPavementPercent),
      blueInfrastructurePercent: clamp(scenario.interventions.blueInfrastructurePercent),
    },
    tags: [...scenario.tags, scaleFactor > 1 ? 'ambitious' : 'conservative'],
  };
}
