/**
 * Explainability Metadata Generator
 * 
 * Generate structured explanations for simulation outputs,
 * showing key drivers, factor contributions, and why certain zones benefit more.
 * 
 * ============================================================================
 * PURPOSE
 * ============================================================================
 * 
 * This module creates machine-readable AND human-readable explanations that:
 * 1. Show WHAT drives temperature changes
 * 2. Quantify HOW MUCH each factor contributes (%)
 * 3. Explain WHY some zones benefit more than others
 * 4. Support UI visualization of the reasoning chain
 */

import type { SimulationInput, SimulationOutput } from '../types/simulation-core';
import type { HeatZone } from '../types/geo-model';
import type { ScenarioDefinition } from '../scenarios/scenario-engine';

// ============================================================================
// EXPLAINABILITY TYPES
// ============================================================================

/**
 * Complete explainability metadata for a simulation
 */
export interface ExplainabilityMetadata {
  /** Unique ID for this explanation */
  readonly id: string;
  
  /** Timestamp of generation */
  readonly generatedAt: Date;
  
  /** The simulation this explains */
  readonly simulationId: string;
  
  /** Key drivers of temperature change */
  readonly keyDrivers: ReadonlyArray<KeyDriver>;
  
  /** Factor contribution breakdown */
  readonly factorContributions: FactorContributions;
  
  /** Zone-level explanations */
  readonly zoneExplanations: ReadonlyArray<ZoneExplanation>;
  
  /** Overall summary */
  readonly summary: ExplainabilitySummary;
  
  /** Visualization hints for UI */
  readonly visualizationHints: VisualizationHints;
}

/**
 * A key driver of temperature change
 */
export interface KeyDriver {
  /** Driver identifier */
  readonly id: string;
  
  /** Human-readable name */
  readonly name: string;
  
  /** Description of how this driver works */
  readonly description: string;
  
  /** Contribution to cooling (°C) */
  readonly coolingContributionCelsius: number;
  
  /** Percentage of total cooling */
  readonly contributionPercent: number;
  
  /** Physical mechanism */
  readonly mechanism: CoolingMechanism;
  
  /** Direction: cooling or heating */
  readonly direction: 'cooling' | 'heating' | 'neutral';
  
  /** Confidence in this driver's contribution */
  readonly confidence: 'high' | 'medium' | 'low';
  
  /** Source/reference for this effect */
  readonly source: string;
}

/**
 * Physical cooling mechanism
 */
export type CoolingMechanism = 
  | 'evapotranspiration'
  | 'shading'
  | 'albedo_increase'
  | 'thermal_mass_reduction'
  | 'wind_channeling'
  | 'synergy_effect'
  | 'urban_density_effect';

/**
 * Breakdown of factor contributions
 */
export interface FactorContributions {
  /** Total cooling achieved (°C) */
  readonly totalCoolingCelsius: number;
  
  /** Individual factor contributions */
  readonly factors: ReadonlyArray<{
    readonly factor: string;
    readonly displayName: string;
    readonly absoluteContribution: number;
    readonly percentContribution: number;
    readonly color: string; // For visualization
  }>;
  
  /** Pie chart data structure */
  readonly pieChartData: ReadonlyArray<{
    readonly name: string;
    readonly value: number;
    readonly color: string;
  }>;
  
  /** Waterfall chart data structure */
  readonly waterfallData: ReadonlyArray<{
    readonly name: string;
    readonly value: number;
    readonly cumulative: number;
    readonly type: 'increase' | 'decrease' | 'total';
  }>;
}

/**
 * Zone-specific explanation
 */
export interface ZoneExplanation {
  /** Zone identifier */
  readonly zoneId: string;
  
  /** Zone name */
  readonly zoneName: string;
  
  /** Zone's cooling (°C) */
  readonly coolingCelsius: number;
  
  /** How this compares to city average */
  readonly comparedToAverage: 'above_average' | 'average' | 'below_average';
  
  /** Why this zone benefits more or less */
  readonly explanation: string;
  
  /** Key factors specific to this zone */
  readonly zoneFactors: ReadonlyArray<{
    readonly factor: string;
    readonly value: number;
    readonly impact: 'positive' | 'negative' | 'neutral';
    readonly explanation: string;
  }>;
  
  /** Recommendations for this specific zone */
  readonly zoneRecommendations: ReadonlyArray<string>;
}

/**
 * Overall summary
 */
export interface ExplainabilitySummary {
  /** One-sentence headline */
  readonly headline: string;
  
  /** Key takeaway for policymakers */
  readonly keyTakeaway: string;
  
  /** Plain language explanation */
  readonly plainLanguage: string;
  
  /** Top 3 insights */
  readonly topInsights: ReadonlyArray<string>;
  
  /** Main uncertainty */
  readonly mainUncertainty: string;
}

/**
 * Hints for UI visualization
 */
export interface VisualizationHints {
  /** Suggested chart types */
  readonly suggestedCharts: ReadonlyArray<'pie' | 'bar' | 'waterfall' | 'sankey' | 'treemap'>;
  
  /** Color palette for factors */
  readonly colorPalette: Record<string, string>;
  
  /** Highlight zones (for map) */
  readonly highlightZones: ReadonlyArray<{
    readonly zoneId: string;
    readonly highlightType: 'top_benefit' | 'low_benefit' | 'vulnerable' | 'priority';
    readonly color: string;
  }>;
  
  /** Animation sequence for storytelling */
  readonly animationSequence: ReadonlyArray<{
    readonly step: number;
    readonly focus: string;
    readonly narrative: string;
  }>;
}

// ============================================================================
// EXPLAINABILITY GENERATION
// ============================================================================

/**
 * Generate explainability metadata for a simulation
 */
export function generateExplainability(
  input: SimulationInput,
  output: SimulationOutput,
  scenario: ScenarioDefinition,
  zones?: ReadonlyArray<HeatZone>
): ExplainabilityMetadata {
  const id = `explain-${Date.now()}`;
  const totalCooling = Math.abs(output.temperatureDeltaCelsius);
  
  // Calculate key drivers
  const keyDrivers = calculateKeyDrivers(input, totalCooling);
  
  // Calculate factor contributions
  const factorContributions = calculateFactorContributions(keyDrivers, totalCooling);
  
  // Generate zone explanations
  const zoneExplanations = zones 
    ? generateZoneExplanations(zones, input, totalCooling)
    : [];
  
  // Generate summary
  const summary = generateSummary(scenario, keyDrivers, totalCooling, zoneExplanations);
  
  // Generate visualization hints
  const visualizationHints = generateVisualizationHints(keyDrivers, zoneExplanations);
  
  return {
    id,
    generatedAt: new Date(),
    simulationId: output.timestamp?.toString() ?? id,
    keyDrivers,
    factorContributions,
    zoneExplanations,
    summary,
    visualizationHints,
  };
}

/**
 * Calculate key drivers of temperature change
 */
function calculateKeyDrivers(input: SimulationInput, totalCooling: number): ReadonlyArray<KeyDriver> {
  const drivers: KeyDriver[] = [];
  
  // Tree canopy contribution
  if (input.treeCanopyIncreasePercent > 0) {
    const treeEvapCooling = input.treeCanopyIncreasePercent * 0.025;
    const treeShadeCooling = input.treeCanopyIncreasePercent * 0.020;
    
    drivers.push({
      id: 'tree_evapotranspiration',
      name: 'Tree Evapotranspiration',
      description: 'Trees release water vapor through leaves, cooling the surrounding air like natural air conditioners.',
      coolingContributionCelsius: treeEvapCooling,
      contributionPercent: (treeEvapCooling / totalCooling) * 100,
      mechanism: 'evapotranspiration',
      direction: 'cooling',
      confidence: 'high',
      source: 'Bowler et al. (2010), Rahman et al. (2020)',
    });
    
    drivers.push({
      id: 'tree_shading',
      name: 'Tree Canopy Shading',
      description: 'Tree canopies block direct sunlight, reducing the amount of heat absorbed by surfaces below.',
      coolingContributionCelsius: treeShadeCooling,
      contributionPercent: (treeShadeCooling / totalCooling) * 100,
      mechanism: 'shading',
      direction: 'cooling',
      confidence: 'high',
      source: 'Oke et al. (2017)',
    });
  }
  
  // Cool surface contribution
  if (input.coolSurfaceIncreasePercent > 0) {
    const coolSurfaceCooling = input.coolSurfaceIncreasePercent * 0.033;
    
    drivers.push({
      id: 'cool_surface_albedo',
      name: 'Reflective Surface Cooling',
      description: 'Light-colored surfaces reflect more sunlight back to space, reducing heat absorption in the urban environment.',
      coolingContributionCelsius: coolSurfaceCooling,
      contributionPercent: (coolSurfaceCooling / totalCooling) * 100,
      mechanism: 'albedo_increase',
      direction: 'cooling',
      confidence: 'high',
      source: 'Santamouris (2014)',
    });
  }
  
  // Synergy effect (if both interventions present)
  if (input.treeCanopyIncreasePercent > 0 && input.coolSurfaceIncreasePercent > 0) {
    const baseCooling = 
      input.treeCanopyIncreasePercent * 0.045 + 
      input.coolSurfaceIncreasePercent * 0.033;
    const synergyCooling = baseCooling * 0.12;
    
    drivers.push({
      id: 'synergy_effect',
      name: 'Combined Strategy Synergy',
      description: 'Trees shade cool surfaces, keeping them cooler and enhancing their reflective efficiency. This creates a bonus cooling effect.',
      coolingContributionCelsius: synergyCooling,
      contributionPercent: (synergyCooling / totalCooling) * 100,
      mechanism: 'synergy_effect',
      direction: 'cooling',
      confidence: 'medium',
      source: 'Combined intervention studies',
    });
  }
  
  // Urban density effect (typically reduces effectiveness)
  if (input.urbanDensityFactor && input.urbanDensityFactor < 1) {
    const densityPenalty = totalCooling * (1 - input.urbanDensityFactor);
    
    drivers.push({
      id: 'urban_density_penalty',
      name: 'Urban Density Effect',
      description: 'Dense urban areas with tall buildings reduce the effectiveness of cooling interventions by limiting air circulation and shading opportunities.',
      coolingContributionCelsius: -densityPenalty,
      contributionPercent: (densityPenalty / totalCooling) * 100,
      mechanism: 'urban_density_effect',
      direction: 'heating',
      confidence: 'medium',
      source: 'Local Climate Zone studies',
    });
  }
  
  return drivers.sort((a, b) => 
    Math.abs(b.coolingContributionCelsius) - Math.abs(a.coolingContributionCelsius)
  );
}

/**
 * Calculate factor contributions for visualization
 */
function calculateFactorContributions(
  drivers: ReadonlyArray<KeyDriver>,
  totalCooling: number
): FactorContributions {
  const colorPalette: Record<string, string> = {
    tree_evapotranspiration: '#22c55e',
    tree_shading: '#16a34a',
    cool_surface_albedo: '#06b6d4',
    synergy_effect: '#8b5cf6',
    urban_density_penalty: '#ef4444',
    other: '#6b7280',
  };
  
  const factors = drivers.map(d => ({
    factor: d.id,
    displayName: d.name,
    absoluteContribution: d.coolingContributionCelsius,
    percentContribution: d.contributionPercent,
    color: colorPalette[d.id] ?? colorPalette.other,
  }));
  
  const pieChartData = drivers
    .filter(d => d.coolingContributionCelsius > 0)
    .map(d => ({
      name: d.name,
      value: Math.abs(d.coolingContributionCelsius),
      color: colorPalette[d.id] ?? colorPalette.other,
    }));
  
  // Waterfall chart data
  let cumulative = 0;
  const waterfallData = drivers.map(d => {
    const entry = {
      name: d.name,
      value: d.coolingContributionCelsius,
      cumulative: cumulative + Math.abs(d.coolingContributionCelsius),
      type: d.direction === 'heating' ? 'decrease' : 'increase' as 'increase' | 'decrease' | 'total',
    };
    cumulative = entry.cumulative;
    return entry;
  });
  
  // Add total
  waterfallData.push({
    name: 'Total Cooling',
    value: totalCooling,
    cumulative: totalCooling,
    type: 'total',
  });
  
  return {
    totalCoolingCelsius: totalCooling,
    factors,
    pieChartData,
    waterfallData,
  };
}

/**
 * Generate zone-specific explanations
 */
function generateZoneExplanations(
  zones: ReadonlyArray<HeatZone>,
  input: SimulationInput,
  avgCooling: number
): ReadonlyArray<ZoneExplanation> {
  return zones.map(zone => {
    // Calculate zone-specific cooling based on characteristics
    const zoneCooling = calculateZoneCooling(zone, input);
    
    const comparedToAverage: 'above_average' | 'average' | 'below_average' = 
      zoneCooling > avgCooling * 1.1 ? 'above_average' :
      zoneCooling < avgCooling * 0.9 ? 'below_average' : 'average';
    
    const zoneFactors = identifyZoneFactors(zone, zoneCooling, avgCooling);
    const explanation = generateZoneNarrative(zone, comparedToAverage, zoneFactors);
    const recommendations = generateZoneRecommendations(zone, zoneFactors);
    
    return {
      zoneId: zone.id,
      zoneName: zone.name,
      coolingCelsius: zoneCooling,
      comparedToAverage,
      explanation,
      zoneFactors,
      zoneRecommendations: recommendations,
    };
  });
}

/**
 * Calculate zone-specific cooling
 */
function calculateZoneCooling(zone: HeatZone, input: SimulationInput): number {
  let baseCooling = 
    input.treeCanopyIncreasePercent * 0.045 +
    input.coolSurfaceIncreasePercent * 0.033;
  
  // Adjust for zone characteristics
  // High tree cover zones benefit more from synergy
  if (zone.landCover.treeCanopyPercent > 20) {
    baseCooling *= 1.15;
  }
  
  // High impervious surface zones benefit more from cool surfaces
  if (zone.landCover.imperviousSurfacePercent > 70) {
    baseCooling *= 0.9; // But less from trees
  }
  
  // Dense areas get less benefit
  if (zone.builtForm.buildingDensity > 0.6) {
    baseCooling *= 0.85;
  }
  
  return Math.round(baseCooling * 100) / 100;
}

/**
 * Identify factors affecting a specific zone
 */
function identifyZoneFactors(
  zone: HeatZone,
  zoneCooling: number,
  avgCooling: number
): ZoneExplanation['zoneFactors'] {
  const factors: ZoneExplanation['zoneFactors'] = [];
  
  // Tree canopy factor
  if (zone.landCover.treeCanopyPercent > 25) {
    factors.push({
      factor: 'Existing Tree Canopy',
      value: zone.landCover.treeCanopyPercent,
      impact: 'positive',
      explanation: 'Higher existing tree cover creates synergy with new plantings.',
    });
  } else if (zone.landCover.treeCanopyPercent < 10) {
    factors.push({
      factor: 'Low Tree Canopy',
      value: zone.landCover.treeCanopyPercent,
      impact: 'negative',
      explanation: 'Low starting point means more investment needed to achieve cooling.',
    });
  }
  
  // Impervious surface factor
  if (zone.landCover.imperviousSurfacePercent > 70) {
    factors.push({
      factor: 'High Impervious Surface',
      value: zone.landCover.imperviousSurfacePercent,
      impact: 'negative',
      explanation: 'Extensive pavement limits tree planting opportunities.',
    });
  }
  
  // Building density factor
  if (zone.builtForm.buildingDensity > 0.5) {
    factors.push({
      factor: 'Building Density',
      value: zone.builtForm.buildingDensity * 100,
      impact: 'negative',
      explanation: 'Tall, dense buildings block wind and shade interventions.',
    });
  }
  
  // Vulnerable population factor
  if (zone.demographics.vulnerablePopulationPercent > 25) {
    factors.push({
      factor: 'Vulnerable Population',
      value: zone.demographics.vulnerablePopulationPercent,
      impact: 'neutral',
      explanation: 'High vulnerability makes cooling benefits especially important here.',
    });
  }
  
  return factors;
}

/**
 * Generate narrative explanation for a zone
 */
function generateZoneNarrative(
  zone: HeatZone,
  comparedToAverage: 'above_average' | 'average' | 'below_average',
  factors: ZoneExplanation['zoneFactors']
): string {
  const benefitLevel = {
    above_average: 'benefits more than average',
    average: 'receives typical benefits',
    below_average: 'benefits less than average',
  }[comparedToAverage];
  
  const positiveFactors = factors.filter(f => f.impact === 'positive');
  const negativeFactors = factors.filter(f => f.impact === 'negative');
  
  let narrative = `${zone.name} ${benefitLevel} from the proposed interventions.`;
  
  if (positiveFactors.length > 0) {
    narrative += ` Advantages include ${positiveFactors.map(f => f.factor.toLowerCase()).join(' and ')}.`;
  }
  
  if (negativeFactors.length > 0) {
    narrative += ` Challenges include ${negativeFactors.map(f => f.factor.toLowerCase()).join(' and ')}.`;
  }
  
  return narrative;
}

/**
 * Generate recommendations for a specific zone
 */
function generateZoneRecommendations(
  zone: HeatZone,
  factors: ZoneExplanation['zoneFactors']
): ReadonlyArray<string> {
  const recommendations: string[] = [];
  
  const hasLowTreeCover = factors.some(f => f.factor === 'Low Tree Canopy');
  const hasHighImpervious = factors.some(f => f.factor === 'High Impervious Surface');
  const hasHighDensity = factors.some(f => f.factor === 'Building Density');
  const hasVulnerable = factors.some(f => f.factor === 'Vulnerable Population');
  
  if (hasLowTreeCover) {
    recommendations.push('Prioritize street tree planting along major corridors');
  }
  
  if (hasHighImpervious) {
    recommendations.push('Focus on cool roofs and pavements where trees cannot be planted');
    recommendations.push('Consider permeable paving where appropriate');
  }
  
  if (hasHighDensity) {
    recommendations.push('Emphasize green roofs on tall buildings');
    recommendations.push('Create pocket parks in available spaces');
  }
  
  if (hasVulnerable) {
    recommendations.push('Fast-track interventions due to vulnerable population');
    recommendations.push('Consider complementary measures like cooling centers');
  }
  
  return recommendations;
}

/**
 * Generate overall summary
 */
function generateSummary(
  scenario: ScenarioDefinition,
  drivers: ReadonlyArray<KeyDriver>,
  totalCooling: number,
  zoneExplanations: ReadonlyArray<ZoneExplanation>
): ExplainabilitySummary {
  const topDriver = drivers[0];
  
  const aboveAverageZones = zoneExplanations.filter(z => z.comparedToAverage === 'above_average');
  const belowAverageZones = zoneExplanations.filter(z => z.comparedToAverage === 'below_average');
  
  const headline = `${scenario.name} achieves ${totalCooling.toFixed(1)}°C cooling, primarily through ${topDriver?.name.toLowerCase() ?? 'combined interventions'}`;
  
  const keyTakeaway = topDriver 
    ? `${topDriver.name} contributes ${topDriver.contributionPercent.toFixed(0)}% of total cooling.`
    : 'Multiple interventions work together to achieve cooling.';
  
  const plainLanguage = `
    The ${scenario.name} scenario would reduce temperatures by about ${totalCooling.toFixed(1)}°C on a typical hot day.
    ${topDriver ? `The biggest contributor is ${topDriver.name.toLowerCase()}, which works by ${topDriver.description.toLowerCase()}` : ''}
    ${aboveAverageZones.length > 0 ? `Zones with existing vegetation like ${aboveAverageZones[0]?.zoneName ?? 'greener areas'} will see the most benefit.` : ''}
    ${belowAverageZones.length > 0 ? `Dense areas like ${belowAverageZones[0]?.zoneName ?? 'commercial zones'} may need additional strategies.` : ''}
  `.trim().replace(/\s+/g, ' ');
  
  const topInsights: string[] = [
    `${topDriver?.name ?? 'Tree cooling'} is the primary driver (${topDriver?.contributionPercent.toFixed(0) ?? '0'}%)`,
    aboveAverageZones.length > 0 
      ? `${aboveAverageZones.length} zones will benefit above average`
      : 'Cooling benefits are evenly distributed',
    drivers.length > 1 && drivers[1]
      ? `${drivers[1].name} provides secondary benefit (${drivers[1].contributionPercent.toFixed(0)}%)`
      : 'Single intervention strategy applied',
  ];
  
  return {
    headline,
    keyTakeaway,
    plainLanguage,
    topInsights,
    mainUncertainty: 'Actual cooling depends on tree species selection, maintenance quality, and local microclimate conditions.',
  };
}

/**
 * Generate visualization hints
 */
function generateVisualizationHints(
  drivers: ReadonlyArray<KeyDriver>,
  zoneExplanations: ReadonlyArray<ZoneExplanation>
): VisualizationHints {
  const colorPalette: Record<string, string> = {
    tree_evapotranspiration: '#22c55e',
    tree_shading: '#16a34a',
    cool_surface_albedo: '#06b6d4',
    synergy_effect: '#8b5cf6',
    urban_density_penalty: '#ef4444',
  };
  
  const highlightZones = zoneExplanations.map(z => ({
    zoneId: z.zoneId,
    highlightType: z.comparedToAverage === 'above_average' ? 'top_benefit' as const :
                   z.comparedToAverage === 'below_average' ? 'low_benefit' as const :
                   'priority' as const,
    color: z.comparedToAverage === 'above_average' ? '#22c55e' :
           z.comparedToAverage === 'below_average' ? '#f97316' : '#3b82f6',
  }));
  
  const animationSequence = [
    { step: 1, focus: 'baseline', narrative: 'Starting with current heat conditions' },
    { step: 2, focus: drivers[0]?.id ?? 'intervention', narrative: `Adding ${drivers[0]?.name ?? 'primary intervention'}` },
    ...(drivers[1] ? [{ step: 3, focus: drivers[1].id, narrative: `Adding ${drivers[1].name}` }] : []),
    { step: drivers.length + 2, focus: 'result', narrative: 'Final cooling achieved' },
  ];
  
  return {
    suggestedCharts: ['pie', 'waterfall', 'bar'],
    colorPalette,
    highlightZones,
    animationSequence,
  };
}
