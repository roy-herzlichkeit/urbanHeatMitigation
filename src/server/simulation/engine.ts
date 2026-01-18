/**
 * Main Simulation Engine
 * Orchestrates the thermal simulation calculations
 */

import type {
  Zone,
  SimulationInput,
  SimulationResult,
  QuickSimulationInput,
  QuickSimulationResult,
  ZoneThermalResult,
  ZoneInterventionBreakdown,
  CityWideThermalSummary,
  CostBenefitSummary,
  EnvironmentalImpactSummary,
  HeatmapData,
  HeatmapCell,
  Season,
} from '../types';
import { BHUBANESWAR_ZONES, getCityMetrics } from '../domain/city';
import {
  COST_PARAMETERS,
  IMPACT_FACTORS,
  BHUBANESWAR_REFERENCE,
  SEASONAL_FACTORS,
} from '../domain/constants';
import {
  calculateBaseUHI,
  applySeasonalFactor,
  applyTimeOfDayFactor,
  calculateSurfaceTemperature,
  calculateAllInterventionEffects,
  calculateThermalComfort,
  type InterventionEffects,
} from './thermal';

// ============================================================================
// SIMULATION ENGINE
// ============================================================================

const MODEL_VERSION = '1.0.0';

/**
 * Run a full simulation with all outputs
 */
export async function runFullSimulation(input: SimulationInput): Promise<SimulationResult> {
  const startTime = performance.now();
  
  const { config, interventions, zoneIds } = input;
  const { timeContext, weather } = config;
  
  // Get zones to simulate
  const zones = zoneIds.length > 0
    ? BHUBANESWAR_ZONES.filter(z => zoneIds.includes(z.id))
    : BHUBANESWAR_ZONES;
  
  // Calculate per-zone results
  const zoneResults: ZoneThermalResult[] = [];
  const interventionBreakdowns: ZoneInterventionBreakdown[] = [];
  
  for (const zone of zones) {
    // Calculate intervention effects
    const effects = calculateAllInterventionEffects(
      zone,
      {
        treeCanopyPercent: interventions.treeCanopyPercent,
        coolRoofPercent: interventions.coolRoofPercent,
        greenSpacePercent: interventions.greenSpacePercent,
        waterFeaturePercent: interventions.waterFeaturePercent || 0,
        coolPavementPercent: interventions.coolPavementPercent || 0,
      },
      timeContext.season,
      weather.relativeHumidity
    );
    
    // Calculate baseline and simulated temperatures
    const baseUHI = calculateBaseUHI(zone);
    const seasonalUHI = applySeasonalFactor(baseUHI, timeContext.season);
    const timeAdjustedUHI = applyTimeOfDayFactor(seasonalUHI, timeContext.timeOfDay);
    
    const baselineTemp = calculateSurfaceTemperature(
      BHUBANESWAR_REFERENCE.ruralReferenceTemp,
      timeAdjustedUHI
    );
    
    const simulatedUHI = Math.max(0, timeAdjustedUHI - effects.totalEffect);
    const simulatedTemp = calculateSurfaceTemperature(
      BHUBANESWAR_REFERENCE.ruralReferenceTemp,
      simulatedUHI
    );
    
    const baselineComfort = calculateThermalComfort(baselineTemp, weather.relativeHumidity);
    const simulatedComfort = calculateThermalComfort(simulatedTemp, weather.relativeHumidity);
    
    zoneResults.push({
      zoneId: zone.id,
      zoneName: zone.name,
      baselineTemperature: Math.round(baselineTemp * 10) / 10,
      simulatedTemperature: Math.round(simulatedTemp * 10) / 10,
      temperatureReduction: Math.round((baselineTemp - simulatedTemp) * 10) / 10,
      baselineUHI: Math.round(timeAdjustedUHI * 10) / 10,
      simulatedUHI: Math.round(simulatedUHI * 10) / 10,
      uhiReduction: Math.round((timeAdjustedUHI - simulatedUHI) * 10) / 10,
      thermalComfortIndex: simulatedComfort,
      comfortImprovement: Math.round((simulatedComfort - baselineComfort) * 10) / 10,
    });
    
    interventionBreakdowns.push({
      zoneId: zone.id,
      treeCanopyEffect: effects.treeCanopyEffect,
      coolRoofEffect: effects.coolRoofEffect,
      greenSpaceEffect: effects.greenSpaceEffect,
      waterFeatureEffect: effects.waterFeatureEffect,
      coolPavementEffect: effects.coolPavementEffect,
      synergyEffect: effects.synergyEffect,
      totalEffect: effects.totalEffect,
    });
  }
  
  // Calculate city-wide summary
  const summary = calculateCitySummary(zoneResults, zones);
  
  // Calculate cost-benefit
  const costBenefit = calculateCostBenefit(zones, interventions, summary);
  
  // Calculate environmental impact
  const environmentalImpact = calculateEnvironmentalImpact(zones, interventions);
  
  // Generate heatmap
  const heatmap = generateHeatmap(zones, zoneResults, config.gridResolution);
  
  const endTime = performance.now();
  
  return {
    id: `sim-${Date.now()}`,
    config,
    input,
    summary,
    zoneResults,
    interventionBreakdown: interventionBreakdowns,
    costBenefit,
    environmentalImpact,
    heatmap,
    computationTimeMs: Math.round(endTime - startTime),
    modelVersion: MODEL_VERSION,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Run a quick/lightweight simulation (for real-time slider updates)
 */
export async function runQuickSimulation(input: QuickSimulationInput): Promise<QuickSimulationResult> {
  const { treeCanopy, coolRoof, greenSpace } = input;
  const season: Season = 'summer';
  
  // Calculate effects for all zones
  let totalReduction = 0;
  let totalUHIReduction = 0;
  let totalBaselineComfort = 0;
  let totalSimulatedComfort = 0;
  
  const zoneReductions: Array<{ name: string; reduction: number; zoneId: string }> = [];
  
  for (const zone of BHUBANESWAR_ZONES) {
    const effects = calculateAllInterventionEffects(
      zone,
      {
        treeCanopyPercent: treeCanopy,
        coolRoofPercent: coolRoof,
        greenSpacePercent: greenSpace,
        waterFeaturePercent: 0,
        coolPavementPercent: 0,
      },
      season,
      60
    );
    
    const baseUHI = calculateBaseUHI(zone);
    const baselineTemp = zone.baseline.baselineTemperature;
    const simulatedTemp = baselineTemp - effects.totalEffect;
    
    totalReduction += effects.totalEffect;
    totalUHIReduction += effects.totalEffect;
    totalBaselineComfort += calculateThermalComfort(baselineTemp, 60);
    totalSimulatedComfort += calculateThermalComfort(simulatedTemp, 60);
    
    zoneReductions.push({
      name: zone.name,
      reduction: effects.totalEffect,
      zoneId: zone.id,
    });
  }
  
  const zoneCount = BHUBANESWAR_ZONES.length;
  const avgReduction = totalReduction / zoneCount;
  const avgUHIReduction = totalUHIReduction / zoneCount;
  const avgBaselineComfort = totalBaselineComfort / zoneCount;
  const avgSimulatedComfort = totalSimulatedComfort / zoneCount;
  
  // Top 3 impacted zones
  const topImpactZones = zoneReductions
    .sort((a, b) => b.reduction - a.reduction)
    .slice(0, 3)
    .map(z => ({ name: z.name, reduction: Math.round(z.reduction * 10) / 10 }));
  
  // Estimate cost
  const cityMetrics = getCityMetrics();
  const totalAreaSqm = cityMetrics.totalAreaSqKm * 1_000_000;
  
  const treeCost = (treeCanopy / 100) * totalAreaSqm * 0.1 * COST_PARAMETERS.treePerUnit / 40;
  const roofCost = (coolRoof / 100) * totalAreaSqm * 0.3 * COST_PARAMETERS.coolRoofPerSqm;
  const greenCost = (greenSpace / 100) * totalAreaSqm * 0.1 * COST_PARAMETERS.greenSpacePerSqm;
  
  const totalCost = treeCost + roofCost + greenCost;
  const costInCrores = totalCost / COST_PARAMETERS.croreToRupees;
  
  // Generate simplified heatmap (8x8 grid)
  const heatmapSummary = generateSimplifiedHeatmap(zoneReductions);
  
  return {
    avgTempReduction: Math.round(avgReduction * 10) / 10,
    uhiReduction: Math.round(avgUHIReduction * 10) / 10,
    comfortImprovement: Math.round(((avgSimulatedComfort - avgBaselineComfort) / avgBaselineComfort) * 100),
    estimatedCostCrores: Math.round(costInCrores * 10) / 10,
    topImpactZones,
    heatmapSummary,
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function calculateCitySummary(
  zoneResults: ZoneThermalResult[],
  zones: Zone[]
): CityWideThermalSummary {
  const reductions = zoneResults.map(r => r.temperatureReduction);
  const baselineTemps = zoneResults.map(r => r.baselineTemperature);
  const simulatedTemps = zoneResults.map(r => r.simulatedTemperature);
  const baselineUHIs = zoneResults.map(r => r.baselineUHI);
  const simulatedUHIs = zoneResults.map(r => r.simulatedUHI);
  
  // Population-weighted reduction
  const totalPop = zones.reduce((sum, z) => sum + z.population, 0);
  let popWeightedReduction = 0;
  for (let i = 0; i < zones.length; i++) {
    popWeightedReduction += zoneResults[i].temperatureReduction * (zones[i].population / totalPop);
  }
  
  // Find hottest zones
  const hottestBeforeIdx = baselineTemps.indexOf(Math.max(...baselineTemps));
  const hottestAfterIdx = simulatedTemps.indexOf(Math.max(...simulatedTemps));
  
  return {
    avgBaselineTemperature: Math.round((baselineTemps.reduce((a, b) => a + b, 0) / baselineTemps.length) * 10) / 10,
    avgSimulatedTemperature: Math.round((simulatedTemps.reduce((a, b) => a + b, 0) / simulatedTemps.length) * 10) / 10,
    avgTemperatureReduction: Math.round((reductions.reduce((a, b) => a + b, 0) / reductions.length) * 10) / 10,
    maxTemperatureReduction: Math.round(Math.max(...reductions) * 10) / 10,
    minTemperatureReduction: Math.round(Math.min(...reductions) * 10) / 10,
    avgBaselineUHI: Math.round((baselineUHIs.reduce((a, b) => a + b, 0) / baselineUHIs.length) * 10) / 10,
    avgSimulatedUHI: Math.round((simulatedUHIs.reduce((a, b) => a + b, 0) / simulatedUHIs.length) * 10) / 10,
    populationWeightedReduction: Math.round(popWeightedReduction * 10) / 10,
    hottestZoneBeforeId: zoneResults[hottestBeforeIdx].zoneId,
    hottestZoneAfterId: zoneResults[hottestAfterIdx].zoneId,
    significantImpactZoneCount: reductions.filter(r => r >= 2).length,
  };
}

function calculateCostBenefit(
  zones: Zone[],
  interventions: { treeCanopyPercent: number; coolRoofPercent: number; greenSpacePercent: number },
  summary: CityWideThermalSummary
): CostBenefitSummary {
  const totalAreaSqm = zones.reduce((sum, z) => sum + z.area.value * 1_000_000, 0);
  const totalPop = zones.reduce((sum, z) => sum + z.population, 0);
  
  // Capital costs
  const treeCost = (interventions.treeCanopyPercent / 100) * totalAreaSqm * 0.1 * (COST_PARAMETERS.treePerUnit / 40);
  const roofCost = (interventions.coolRoofPercent / 100) * totalAreaSqm * 0.3 * COST_PARAMETERS.coolRoofPerSqm;
  const greenCost = (interventions.greenSpacePercent / 100) * totalAreaSqm * 0.1 * COST_PARAMETERS.greenSpacePerSqm;
  
  const totalCost = treeCost + roofCost + greenCost;
  const annualMaintenance = totalCost * COST_PARAMETERS.maintenancePercent;
  
  // Benefits
  const avgReduction = summary.avgTemperatureReduction;
  const energySavingsKwh = avgReduction * IMPACT_FACTORS.energySavingsPerDegree * totalAreaSqm * 0.3;
  const annualEnergySavings = energySavingsKwh * IMPACT_FACTORS.electricityCost;
  
  const healthSavings = avgReduction * IMPACT_FACTORS.healthSavingsPerDegreePerCapita * totalPop;
  
  // CO2
  const treesPlanted = (interventions.treeCanopyPercent / 100) * totalAreaSqm * 0.1 / 40 * COST_PARAMETERS.treesPerHectare / 100;
  const carbonFromTrees = treesPlanted * IMPACT_FACTORS.co2PerTree;
  const carbonFromEnergy = (energySavingsKwh * IMPACT_FACTORS.co2PerKwh) / 1000;
  
  // Payback
  const annualBenefits = annualEnergySavings + healthSavings - annualMaintenance;
  const paybackYears = annualBenefits > 0 ? totalCost / annualBenefits : 999;
  
  return {
    totalCost: Math.round(totalCost),
    costPerDegree: Math.round(totalCost / Math.max(0.1, avgReduction)),
    annualMaintenanceCost: Math.round(annualMaintenance),
    annualEnergySavings: Math.round(annualEnergySavings),
    healthCostSavings: Math.round(healthSavings),
    paybackPeriod: Math.round(paybackYears * 10) / 10,
    carbonSequestration: Math.round(carbonFromTrees + carbonFromEnergy),
  };
}

function calculateEnvironmentalImpact(
  zones: Zone[],
  interventions: { treeCanopyPercent: number; coolRoofPercent: number; greenSpacePercent: number }
): EnvironmentalImpactSummary {
  const totalAreaSqm = zones.reduce((sum, z) => sum + z.area.value * 1_000_000, 0);
  
  const newTreeCanopyArea = (interventions.treeCanopyPercent / 100) * totalAreaSqm * 0.1;
  const coolRoofArea = (interventions.coolRoofPercent / 100) * totalAreaSqm * 0.3;
  const greenSpaceArea = (interventions.greenSpacePercent / 100) * totalAreaSqm * 0.1;
  
  // Air quality improvement (0-10 scale)
  const airQuality = Math.min(10, 
    (interventions.treeCanopyPercent / 10) * 0.8 + 
    (interventions.greenSpacePercent / 10) * 0.5
  );
  
  // Stormwater (liters per sqm of green/permeable area)
  const stormwaterCapacity = (newTreeCanopyArea * 25 + greenSpaceArea * 60) / 1_000_000; // Million liters
  
  // Biodiversity (0-10 scale)
  const biodiversity = Math.min(10,
    (interventions.treeCanopyPercent / 10) * 0.9 +
    (interventions.greenSpacePercent / 10) * 1.0
  );
  
  return {
    newTreeCanopyArea: Math.round(newTreeCanopyArea),
    coolRoofArea: Math.round(coolRoofArea),
    greenSpaceArea: Math.round(greenSpaceArea),
    airQualityImprovement: Math.round(airQuality * 10) / 10,
    stormwaterCapacity: Math.round(stormwaterCapacity * 10) / 10,
    biodiversityImprovement: Math.round(biodiversity * 10) / 10,
  };
}

function generateHeatmap(
  zones: Zone[],
  results: ZoneThermalResult[],
  resolution: number = 100
): HeatmapData {
  // Find bounding box of all zones
  const bounds = {
    north: Math.max(...zones.map(z => z.bounds.north)),
    south: Math.min(...zones.map(z => z.bounds.south)),
    east: Math.max(...zones.map(z => z.bounds.east)),
    west: Math.min(...zones.map(z => z.bounds.west)),
  };
  
  const latRange = bounds.north - bounds.south;
  const lngRange = bounds.east - bounds.west;
  
  // Calculate grid dimensions
  const rows = Math.ceil(latRange / (resolution / 111000)); // ~111km per degree lat
  const cols = Math.ceil(lngRange / (resolution / 85000));  // ~85km per degree lng at this latitude
  
  const cells: HeatmapCell[] = [];
  let tempMin = Infinity;
  let tempMax = -Infinity;
  let baselineMin = Infinity;
  let baselineMax = -Infinity;
  
  // Create result lookup
  const resultMap = new Map(results.map(r => [r.zoneId, r]));
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const lat = bounds.north - (row + 0.5) * (latRange / rows);
      const lng = bounds.west + (col + 0.5) * (lngRange / cols);
      
      // Find which zone this cell belongs to
      const zone = findZoneForPoint(zones, lat, lng);
      
      if (zone) {
        const result = resultMap.get(zone.id);
        if (result) {
          const cell: HeatmapCell = {
            x: col,
            y: row,
            lat,
            lng,
            zoneId: zone.id,
            baselineTemp: result.baselineTemperature,
            simulatedTemp: result.simulatedTemperature,
            tempChange: result.simulatedTemperature - result.baselineTemperature,
          };
          
          cells.push(cell);
          
          tempMin = Math.min(tempMin, cell.simulatedTemp);
          tempMax = Math.max(tempMax, cell.simulatedTemp);
          baselineMin = Math.min(baselineMin, cell.baselineTemp);
          baselineMax = Math.max(baselineMax, cell.baselineTemp);
        }
      }
    }
  }
  
  return {
    rows,
    cols,
    cellSize: resolution,
    bounds,
    cells,
    tempRange: {
      min: tempMin,
      max: tempMax,
      baselineMin,
      baselineMax,
    },
  };
}

function generateSimplifiedHeatmap(
  zoneReductions: Array<{ name: string; reduction: number; zoneId: string }>
): QuickSimulationResult['heatmapSummary'] {
  // Create an 8x8 simplified grid
  const gridSize = 8;
  const cells: Array<{ x: number; y: number; temp: number; change: number }> = [];
  
  // Map zones to grid positions (simplified)
  const zonesPerCell = Math.ceil(zoneReductions.length / (gridSize * gridSize));
  
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const idx = y * gridSize + x;
      const zoneIdx = idx % zoneReductions.length;
      const zone = zoneReductions[zoneIdx];
      
      // Get baseline temp for the zone
      const zoneData = BHUBANESWAR_ZONES.find(z => z.id === zone.zoneId);
      const baseTemp = zoneData?.baseline.baselineTemperature || 38;
      
      cells.push({
        x,
        y,
        temp: Math.round((baseTemp - zone.reduction) * 10) / 10,
        change: -Math.round(zone.reduction * 10) / 10,
      });
    }
  }
  
  return { cells, gridSize };
}

function findZoneForPoint(zones: Zone[], lat: number, lng: number): Zone | undefined {
  return zones.find(z => 
    lat <= z.bounds.north &&
    lat >= z.bounds.south &&
    lng <= z.bounds.east &&
    lng >= z.bounds.west
  );
}

// ============================================================================
// EXPORTS
// ============================================================================

export { calculateAllInterventionEffects, calculateThermalComfort } from './thermal';
