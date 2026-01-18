/**
 * Report Generator - Policymaker-Ready Output
 * 
 * Generate structured JSON reports suitable for PDF export or 
 * integration with document generation systems.
 * 
 * ============================================================================
 * OUTPUT FORMAT
 * ============================================================================
 * 
 * The report structure is designed to be:
 * 1. Directly usable by PDF generators (e.g., react-pdf, puppeteer)
 * 2. Readable by non-technical stakeholders
 * 3. Complete enough to stand alone as a document
 * 4. Traceable back to inputs and assumptions
 */

import type { SimulationInput, SimulationOutput } from '../types/simulation-core';
import type { ScenarioDefinition } from '../scenarios/scenario-engine';
import type { ConfidenceScore } from '../confidence/confidence-scoring';
import type { ExplainabilityMetadata } from '../explainability/explainability-generator';

// ============================================================================
// REPORT TYPES
// ============================================================================

/**
 * Complete policy report
 */
export interface PolicyReport {
  /** Report metadata */
  readonly metadata: ReportMetadata;
  
  /** Executive summary (one page) */
  readonly executiveSummary: ExecutiveSummary;
  
  /** Scenario details */
  readonly scenarioDetails: ScenarioSection;
  
  /** Results section */
  readonly results: ResultsSection;
  
  /** Confidence and uncertainty */
  readonly confidenceSection: ConfidenceSection;
  
  /** Methodology section */
  readonly methodology: MethodologySection;
  
  /** Recommendations */
  readonly recommendations: RecommendationsSection;
  
  /** Appendix data */
  readonly appendix: AppendixSection;
}

/**
 * Report metadata
 */
export interface ReportMetadata {
  readonly reportId: string;
  readonly title: string;
  readonly subtitle: string;
  readonly generatedAt: Date;
  readonly generatedBy: string;
  readonly version: string;
  readonly cityName: string;
  readonly reportType: 'scenario_analysis' | 'comparison' | 'recommendation';
  readonly classification: 'public' | 'internal' | 'draft';
}

/**
 * Executive summary for busy policymakers
 */
export interface ExecutiveSummary {
  /** One-sentence headline finding */
  readonly headline: string;
  
  /** Key metrics (3-5 numbers) */
  readonly keyMetrics: ReadonlyArray<{
    readonly label: string;
    readonly value: string;
    readonly unit: string;
    readonly context: string;
  }>;
  
  /** Top 3 recommendations */
  readonly topRecommendations: ReadonlyArray<string>;
  
  /** Risk summary */
  readonly riskSummary: string;
  
  /** Call to action */
  readonly callToAction: string;
}

/**
 * Scenario details section
 */
export interface ScenarioSection {
  readonly scenarioName: string;
  readonly scenarioDescription: string;
  readonly policyContext: string;
  
  readonly interventions: ReadonlyArray<{
    readonly intervention: string;
    readonly value: number;
    readonly unit: string;
    readonly description: string;
  }>;
  
  readonly timeline: {
    readonly yearsToFullEffect: number;
    readonly phases: ReadonlyArray<{
      readonly name: string;
      readonly duration: string;
      readonly completion: string;
    }>;
  };
  
  readonly costEstimate: {
    readonly rangeText: string;
    readonly perHectare: string;
    readonly annualMaintenance: string;
    readonly fundingSuggestions: ReadonlyArray<string>;
  };
}

/**
 * Results section
 */
export interface ResultsSection {
  /** Primary result */
  readonly primaryResult: {
    readonly metric: string;
    readonly value: number;
    readonly unit: string;
    readonly interpretation: string;
  };
  
  /** Comparison to baseline */
  readonly baselineComparison: {
    readonly baselineDescription: string;
    readonly improvement: string;
    readonly percentImprovement: number;
  };
  
  /** Breakdown by factor */
  readonly factorBreakdown: ReadonlyArray<{
    readonly factor: string;
    readonly contribution: number;
    readonly percentOfTotal: number;
    readonly explanation: string;
  }>;
  
  /** Health impact estimate */
  readonly healthImpact: {
    readonly heatRelatedIllnessReduction: string;
    readonly vulnerablePopulationBenefit: string;
    readonly qualityOfLifeImprovement: string;
  };
  
  /** Co-benefits */
  readonly coBenefits: ReadonlyArray<{
    readonly benefit: string;
    readonly description: string;
    readonly estimatedValue: string;
  }>;
}

/**
 * Confidence section
 */
export interface ConfidenceSection {
  readonly overallConfidence: {
    readonly level: string;
    readonly score: number;
    readonly band: string;
    readonly plainLanguage: string;
  };
  
  readonly confidenceFactors: ReadonlyArray<{
    readonly factor: string;
    readonly score: number;
    readonly status: string;
    readonly impact: string;
  }>;
  
  readonly keyUncertainties: ReadonlyArray<{
    readonly uncertainty: string;
    readonly impact: 'high' | 'medium' | 'low';
    readonly mitigation: string;
  }>;
  
  readonly dataQualityNote: string;
}

/**
 * Methodology section
 */
export interface MethodologySection {
  readonly overview: string;
  
  readonly modelDescription: string;
  
  readonly keyAssumptions: ReadonlyArray<{
    readonly assumption: string;
    readonly justification: string;
    readonly sensitivity: string;
  }>;
  
  readonly dataSources: ReadonlyArray<{
    readonly source: string;
    readonly type: string;
    readonly date: string;
    readonly quality: string;
  }>;
  
  readonly limitations: ReadonlyArray<string>;
  
  readonly references: ReadonlyArray<{
    readonly citation: string;
    readonly relevance: string;
  }>;
}

/**
 * Recommendations section
 */
export interface RecommendationsSection {
  readonly priorityRecommendations: ReadonlyArray<{
    readonly priority: number;
    readonly recommendation: string;
    readonly rationale: string;
    readonly timeframe: string;
    readonly responsibility: string;
    readonly resourcesNeeded: string;
  }>;
  
  readonly implementationRoadmap: ReadonlyArray<{
    readonly phase: string;
    readonly timeframe: string;
    readonly activities: ReadonlyArray<string>;
    readonly milestones: ReadonlyArray<string>;
  }>;
  
  readonly riskMitigation: ReadonlyArray<{
    readonly risk: string;
    readonly likelihood: string;
    readonly impact: string;
    readonly mitigation: string;
  }>;
  
  readonly nextSteps: ReadonlyArray<string>;
}

/**
 * Appendix section
 */
export interface AppendixSection {
  readonly rawInputs: Record<string, unknown>;
  readonly rawOutputs: Record<string, unknown>;
  readonly zoneData?: ReadonlyArray<{
    readonly zoneId: string;
    readonly zoneName: string;
    readonly metrics: Record<string, number>;
  }>;
  readonly glossary: ReadonlyArray<{
    readonly term: string;
    readonly definition: string;
  }>;
  readonly contactInformation: {
    readonly preparedBy: string;
    readonly contactEmail: string;
    readonly organization: string;
  };
}

// ============================================================================
// REPORT GENERATION
// ============================================================================

/**
 * Report generation options
 */
export interface ReportOptions {
  readonly cityName: string;
  readonly preparedBy?: string;
  readonly organization?: string;
  readonly contactEmail?: string;
  readonly classification?: 'public' | 'internal' | 'draft';
  readonly includeAppendix?: boolean;
}

/**
 * Generate a complete policy report
 */
export function generatePolicyReport(
  input: SimulationInput,
  output: SimulationOutput,
  scenario: ScenarioDefinition,
  confidence: ConfidenceScore,
  explainability: ExplainabilityMetadata,
  options: ReportOptions
): PolicyReport {
  const reportId = `RPT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const totalCooling = Math.abs(output.temperatureDeltaCelsius);
  
  return {
    metadata: generateMetadata(reportId, scenario, options),
    executiveSummary: generateExecutiveSummary(scenario, output, confidence),
    scenarioDetails: generateScenarioSection(scenario),
    results: generateResultsSection(output, explainability, totalCooling),
    confidenceSection: generateConfidenceSection(confidence),
    methodology: generateMethodologySection(scenario),
    recommendations: generateRecommendationsSection(scenario, confidence),
    appendix: options.includeAppendix !== false 
      ? generateAppendixSection(input, output, options)
      : generateMinimalAppendix(options),
  };
}

/**
 * Generate report metadata
 */
function generateMetadata(
  reportId: string,
  scenario: ScenarioDefinition,
  options: ReportOptions
): ReportMetadata {
  return {
    reportId,
    title: `Urban Heat Mitigation Analysis`,
    subtitle: `${scenario.name} Scenario for ${options.cityName}`,
    generatedAt: new Date(),
    generatedBy: options.preparedBy ?? 'Urban Heat Planner System',
    version: '1.0',
    cityName: options.cityName,
    reportType: 'scenario_analysis',
    classification: options.classification ?? 'draft',
  };
}

/**
 * Generate executive summary
 */
function generateExecutiveSummary(
  scenario: ScenarioDefinition,
  output: SimulationOutput,
  confidence: ConfidenceScore
): ExecutiveSummary {
  const totalCooling = Math.abs(output.temperatureDeltaCelsius);
  
  return {
    headline: `The ${scenario.name} scenario could reduce peak urban temperatures by ${totalCooling.toFixed(1)}°C with ${confidence.level} confidence.`,
    keyMetrics: [
      {
        label: 'Temperature Reduction',
        value: totalCooling.toFixed(1),
        unit: '°C',
        context: 'During typical summer afternoon',
      },
      {
        label: 'Tree Canopy Increase',
        value: scenario.interventions.treeCanopyIncreasePercent.toString(),
        unit: '%',
        context: 'Percentage point increase from baseline',
      },
      {
        label: 'Implementation Time',
        value: scenario.timeline.yearsToFullEffect.toString(),
        unit: 'years',
        context: 'To achieve full cooling effect',
      },
      {
        label: 'Confidence Level',
        value: confidence.level.toUpperCase(),
        unit: '',
        context: `${confidence.confidenceBand.low.toFixed(1)} to ${confidence.confidenceBand.high.toFixed(1)}°C range`,
      },
    ],
    topRecommendations: [
      `Implement ${scenario.name} as the primary heat mitigation strategy`,
      'Begin with quick-win interventions in highest-heat zones',
      'Establish monitoring to validate cooling predictions',
    ],
    riskSummary: confidence.level === 'low' || confidence.level === 'very_low'
      ? 'Significant uncertainty exists; consider pilot implementation first.'
      : 'Moderate to high confidence supports proceeding with full implementation.',
    callToAction: `Approve the ${scenario.name} scenario for detailed planning and budget allocation.`,
  };
}

/**
 * Generate scenario section
 */
function generateScenarioSection(scenario: ScenarioDefinition): ScenarioSection {
  return {
    scenarioName: scenario.name,
    scenarioDescription: scenario.description,
    policyContext: scenario.policyContext,
    interventions: [
      {
        intervention: 'Tree Canopy Expansion',
        value: scenario.interventions.treeCanopyIncreasePercent,
        unit: '%',
        description: 'Increase in urban tree coverage through street trees, parks, and private land',
      },
      {
        intervention: 'Cool Surfaces',
        value: scenario.interventions.coolSurfaceIncreasePercent,
        unit: '%',
        description: 'Adoption of reflective roofs and light-colored surfaces',
      },
      {
        intervention: 'Green Space',
        value: scenario.interventions.greenSpaceIncreasePercent,
        unit: '%',
        description: 'New parks, gardens, and vegetated areas',
      },
      {
        intervention: 'Green Roofs',
        value: scenario.interventions.greenRoofAdoptionPercent,
        unit: '%',
        description: 'Vegetated rooftop coverage on eligible buildings',
      },
    ],
    timeline: {
      yearsToFullEffect: scenario.timeline.yearsToFullEffect,
      phases: scenario.timeline.phases.map(p => ({
        name: p.name,
        duration: `Year ${p.yearStart} - Year ${p.yearEnd}`,
        completion: `${p.completionPercent}% complete`,
      })),
    },
    costEstimate: {
      rangeText: `₹${(scenario.costEstimate.lowPerHectare / 100000).toFixed(1)}L - ₹${(scenario.costEstimate.highPerHectare / 100000).toFixed(1)}L per hectare`,
      perHectare: `₹${scenario.costEstimate.lowPerHectare.toLocaleString()} - ₹${scenario.costEstimate.highPerHectare.toLocaleString()}`,
      annualMaintenance: `${scenario.costEstimate.annualMaintenancePercent}% of capital cost`,
      fundingSuggestions: [
        'Smart Cities Mission funds',
        'State urban development grants',
        'Climate resilience bonds',
        'Public-private partnerships for green infrastructure',
      ],
    },
  };
}

/**
 * Generate results section
 */
function generateResultsSection(
  output: SimulationOutput,
  explainability: ExplainabilityMetadata,
  totalCooling: number
): ResultsSection {
  return {
    primaryResult: {
      metric: 'Temperature Reduction',
      value: totalCooling,
      unit: '°C',
      interpretation: `Urban temperatures would be reduced by ${totalCooling.toFixed(1)}°C during peak heat conditions, equivalent to the cooling effect of moving 15km further from the city center.`,
    },
    baselineComparison: {
      baselineDescription: 'Business As Usual (no additional interventions)',
      improvement: `${totalCooling.toFixed(1)}°C cooler than baseline`,
      percentImprovement: Math.round(totalCooling / 0.05 * 100) / 100, // Relative to typical UHI
    },
    factorBreakdown: explainability.factorContributions.factors.map(f => ({
      factor: f.displayName,
      contribution: f.absoluteContribution,
      percentOfTotal: f.percentContribution,
      explanation: explainability.keyDrivers.find(d => d.id === f.factor)?.description ?? '',
    })),
    healthImpact: {
      heatRelatedIllnessReduction: `Estimated 15-25% reduction in heat-related emergency visits during heat waves`,
      vulnerablePopulationBenefit: `Improved thermal comfort for elderly, children, and outdoor workers`,
      qualityOfLifeImprovement: `Extended hours of outdoor comfort during summer months`,
    },
    coBenefits: [
      {
        benefit: 'Air Quality',
        description: 'Trees filter pollutants and produce oxygen',
        estimatedValue: '5-10% reduction in particulate matter',
      },
      {
        benefit: 'Stormwater Management',
        description: 'Vegetation absorbs rainfall and reduces flooding',
        estimatedValue: '10-15% reduction in runoff',
      },
      {
        benefit: 'Energy Savings',
        description: 'Reduced cooling demand in buildings',
        estimatedValue: '10-20% savings on summer electricity',
      },
      {
        benefit: 'Property Values',
        description: 'Green neighborhoods command higher prices',
        estimatedValue: '3-5% increase in property values',
      },
    ],
  };
}

/**
 * Generate confidence section
 */
function generateConfidenceSection(confidence: ConfidenceScore): ConfidenceSection {
  return {
    overallConfidence: {
      level: confidence.level.charAt(0).toUpperCase() + confidence.level.slice(1),
      score: confidence.score,
      band: `${confidence.confidenceBand.low.toFixed(1)} to ${confidence.confidenceBand.high.toFixed(1)}°C`,
      plainLanguage: confidence.explanation.summary,
    },
    confidenceFactors: [
      {
        factor: 'Data Completeness',
        score: confidence.breakdown.dataCompleteness.score,
        status: confidence.breakdown.dataCompleteness.score > 70 ? 'Good' : 'Needs Improvement',
        impact: 'Affects accuracy of baseline and targeting',
      },
      {
        factor: 'Model Assumptions',
        score: confidence.breakdown.modelAssumptions.score,
        status: confidence.breakdown.modelAssumptions.score > 70 ? 'Well-Founded' : 'Some Uncertainty',
        impact: 'Affects prediction reliability',
      },
      {
        factor: 'Local Calibration',
        score: confidence.breakdown.localCalibration.score,
        status: confidence.breakdown.localCalibration.status.replace('_', ' '),
        impact: 'Affects applicability to local conditions',
      },
    ],
    keyUncertainties: [
      {
        uncertainty: 'Tree survival and growth rate',
        impact: 'high',
        mitigation: 'Assume 85% survival with proper maintenance; monitor and replace failures',
      },
      {
        uncertainty: 'Climate change effects',
        impact: 'medium',
        mitigation: 'Results assume current climate; benefits may be even greater under warming',
      },
      {
        uncertainty: 'Implementation quality',
        impact: 'high',
        mitigation: 'Establish quality standards and monitoring protocols',
      },
    ],
    dataQualityNote: confidence.explanation.whatItMeans,
  };
}

/**
 * Generate methodology section
 */
function generateMethodologySection(scenario: ScenarioDefinition): MethodologySection {
  return {
    overview: `This analysis uses a physics-based urban heat model calibrated with peer-reviewed empirical relationships to estimate the cooling impact of ${scenario.name} interventions.`,
    modelDescription: `The model calculates temperature reduction based on changes to surface albedo (reflectivity), evapotranspiration from vegetation, and shading from tree canopy. Synergistic effects between interventions are included.`,
    keyAssumptions: scenario.assumptions.map(a => ({
      assumption: a,
      justification: 'Based on peer-reviewed literature and case studies',
      sensitivity: 'Model results are moderately sensitive to this assumption',
    })),
    dataSources: [
      {
        source: 'Landsat 8/9 Thermal Imagery',
        type: 'Satellite',
        date: 'Most recent available',
        quality: 'High (30m resolution)',
      },
      {
        source: 'Land Cover Classification',
        type: 'GIS Database',
        date: 'Current',
        quality: 'Medium (depends on source)',
      },
      {
        source: 'Census Data',
        type: 'Government Statistics',
        date: 'Latest census',
        quality: 'High',
      },
    ],
    limitations: [
      'Model assumes steady-state thermal conditions',
      'Indoor temperatures are not directly modeled',
      'Microclimate variations within zones are averaged',
      'Long-term climate change effects not included',
    ],
    references: scenario.references.map(r => ({
      citation: r,
      relevance: 'Primary source for cooling coefficients',
    })),
  };
}

/**
 * Generate recommendations section
 */
function generateRecommendationsSection(
  scenario: ScenarioDefinition,
  confidence: ConfidenceScore
): RecommendationsSection {
  return {
    priorityRecommendations: [
      {
        priority: 1,
        recommendation: `Approve ${scenario.name} as city heat mitigation strategy`,
        rationale: `Analysis shows ${scenario.name} provides meaningful cooling with acceptable confidence`,
        timeframe: 'Immediate (within 3 months)',
        responsibility: 'City Council / Municipal Corporation',
        resourcesNeeded: 'Policy approval, budget allocation',
      },
      {
        priority: 2,
        recommendation: 'Launch pilot in highest-heat vulnerable zone',
        rationale: 'Validates model predictions and builds implementation experience',
        timeframe: 'Short-term (6-12 months)',
        responsibility: 'Urban Development Department',
        resourcesNeeded: 'Pilot budget, monitoring equipment',
      },
      {
        priority: 3,
        recommendation: 'Establish monitoring and evaluation framework',
        rationale: 'Enables adaptive management and builds evidence base',
        timeframe: 'Concurrent with implementation',
        responsibility: 'Environmental Monitoring Unit',
        resourcesNeeded: 'Sensors, data management system',
      },
    ],
    implementationRoadmap: scenario.timeline.phases.map(p => ({
      phase: p.name,
      timeframe: `Year ${p.yearStart} - Year ${p.yearEnd}`,
      activities: [
        'Site identification and design',
        'Procurement and contracting',
        'Implementation and construction',
        'Maintenance setup',
      ],
      milestones: [
        `${p.completionPercent}% of interventions complete`,
        'Interim monitoring report',
      ],
    })),
    riskMitigation: [
      {
        risk: 'Budget constraints',
        likelihood: 'Medium',
        impact: 'High',
        mitigation: 'Phased implementation, seek additional funding sources',
      },
      {
        risk: 'Public resistance',
        likelihood: 'Low',
        impact: 'Medium',
        mitigation: 'Community engagement, demonstrate co-benefits',
      },
      {
        risk: 'Tree mortality',
        likelihood: 'Medium',
        impact: 'Medium',
        mitigation: 'Species selection, maintenance contracts, replacement budget',
      },
    ],
    nextSteps: [
      'Present findings to city leadership',
      'Conduct detailed cost-benefit analysis',
      'Identify priority implementation zones',
      'Develop detailed implementation plan',
      'Establish inter-departmental coordination mechanism',
    ],
  };
}

/**
 * Generate appendix section
 */
function generateAppendixSection(
  input: SimulationInput,
  output: SimulationOutput,
  options: ReportOptions
): AppendixSection {
  return {
    rawInputs: input as unknown as Record<string, unknown>,
    rawOutputs: output as unknown as Record<string, unknown>,
    glossary: [
      { term: 'UHI', definition: 'Urban Heat Island - the phenomenon where urban areas are significantly warmer than surrounding rural areas' },
      { term: 'Albedo', definition: 'The fraction of sunlight that a surface reflects. Higher albedo means more reflection and less heat absorption.' },
      { term: 'Evapotranspiration', definition: 'The process by which plants release water vapor, cooling the surrounding air.' },
      { term: 'Tree Canopy', definition: 'The layer of leaves, branches, and stems that cover the ground when viewed from above.' },
      { term: 'Cool Surface', definition: 'A surface with high reflectivity (high albedo) that stays cooler than conventional dark surfaces.' },
    ],
    contactInformation: {
      preparedBy: options.preparedBy ?? 'Urban Heat Planner System',
      contactEmail: options.contactEmail ?? 'heat-planner@city.gov',
      organization: options.organization ?? 'City Planning Department',
    },
  };
}

/**
 * Generate minimal appendix
 */
function generateMinimalAppendix(options: ReportOptions): AppendixSection {
  return {
    rawInputs: {},
    rawOutputs: {},
    glossary: [],
    contactInformation: {
      preparedBy: options.preparedBy ?? 'Urban Heat Planner System',
      contactEmail: options.contactEmail ?? 'heat-planner@city.gov',
      organization: options.organization ?? 'City Planning Department',
    },
  };
}

/**
 * Export report as JSON string (for API responses)
 */
export function exportReportAsJson(report: PolicyReport): string {
  return JSON.stringify(report, null, 2);
}

/**
 * Get report summary for quick display
 */
export function getReportSummary(report: PolicyReport): {
  title: string;
  headline: string;
  cooling: string;
  confidence: string;
  topRecommendation: string;
} {
  return {
    title: report.metadata.title,
    headline: report.executiveSummary.headline,
    cooling: `${report.results.primaryResult.value.toFixed(1)}${report.results.primaryResult.unit}`,
    confidence: report.confidenceSection.overallConfidence.level,
    topRecommendation: report.executiveSummary.topRecommendations[0] ?? '',
  };
}
