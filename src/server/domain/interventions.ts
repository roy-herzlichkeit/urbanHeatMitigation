/**
 * Intervention Definitions
 * Standard intervention types with effectiveness parameters
 */

import type { InterventionDefinition, InterventionType } from '../types';
import { INTERVENTION_EFFECTIVENESS, COST_PARAMETERS } from './constants';

// ============================================================================
// INTERVENTION DEFINITIONS
// ============================================================================

export const INTERVENTION_DEFINITIONS: Record<InterventionType, InterventionDefinition> = {
  // ----------------------------------------------------------------------------
  // VEGETATION INTERVENTIONS
  // ----------------------------------------------------------------------------
  tree_planting: {
    id: 'int-tree-planting',
    name: 'Urban Tree Planting',
    description: 'Strategic planting of shade trees along streets and public spaces',
    type: 'tree_planting',
    category: 'vegetation',
    effectiveness: {
      maxTemperatureReduction: INTERVENTION_EFFECTIVENESS.treeCanopy.maxEffectiveness,
      albedoChange: 0.05,
      evapotranspirationChange: INTERVENTION_EFFECTIVENESS.treeCanopy.evapotranspirationRate,
      shadingFactor: INTERVENTION_EFFECTIVENESS.treeCanopy.shadingFactor,
      thermalMassChange: 0,
      windModificationFactor: 0.85,
      maturationYears: 10,
      degradationRate: 1,
    },
    cost: {
      capitalCostPerSqm: COST_PARAMETERS.treePerUnit / 40, // 1 tree per 40 sqm
      maintenanceCostPerSqm: 15,
      implementationMonths: 6,
      lifespanYears: 50,
    },
    coBenefits: {
      airQualityImprovement: 8,
      stormwaterCapacity: 25,
      carbonSequestration: 22,
      biodiversityIndex: 9,
      socialValue: 9,
      energySavings: 15,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8', 'LCZ9'],
    minCoverage: 5,
    maxCoverage: 40,
    isScalable: true,
  },

  green_roof: {
    id: 'int-green-roof',
    name: 'Green Roof Installation',
    description: 'Vegetated rooftop systems with growing medium and plants',
    type: 'green_roof',
    category: 'vegetation',
    effectiveness: {
      maxTemperatureReduction: 3.2,
      albedoChange: 0.15,
      evapotranspirationChange: 4.5,
      shadingFactor: 0,
      thermalMassChange: 500,
      windModificationFactor: 1.0,
      maturationYears: 2,
      degradationRate: 2,
    },
    cost: {
      capitalCostPerSqm: 2500,
      maintenanceCostPerSqm: 150,
      implementationMonths: 3,
      lifespanYears: 30,
    },
    coBenefits: {
      airQualityImprovement: 5,
      stormwaterCapacity: 45,
      carbonSequestration: 5,
      biodiversityIndex: 6,
      socialValue: 7,
      energySavings: 25,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ8'],
    minCoverage: 10,
    maxCoverage: 60,
    isScalable: true,
  },

  green_wall: {
    id: 'int-green-wall',
    name: 'Vertical Green Wall',
    description: 'Vegetated wall systems on building facades',
    type: 'green_wall',
    category: 'vegetation',
    effectiveness: {
      maxTemperatureReduction: 2.5,
      albedoChange: 0.1,
      evapotranspirationChange: 3.0,
      shadingFactor: 0.2,
      thermalMassChange: 200,
      windModificationFactor: 0.95,
      maturationYears: 1,
      degradationRate: 3,
    },
    cost: {
      capitalCostPerSqm: 3500,
      maintenanceCostPerSqm: 200,
      implementationMonths: 2,
      lifespanYears: 20,
    },
    coBenefits: {
      airQualityImprovement: 6,
      stormwaterCapacity: 15,
      carbonSequestration: 3,
      biodiversityIndex: 5,
      socialValue: 8,
      energySavings: 18,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5'],
    minCoverage: 5,
    maxCoverage: 30,
    isScalable: true,
  },

  park_creation: {
    id: 'int-park-creation',
    name: 'Urban Park Development',
    description: 'Creation of new green spaces and urban parks',
    type: 'park_creation',
    category: 'vegetation',
    effectiveness: {
      maxTemperatureReduction: INTERVENTION_EFFECTIVENESS.greenSpace.maxEffectiveness,
      albedoChange: 0.12,
      evapotranspirationChange: 6.0,
      shadingFactor: 0.25,
      thermalMassChange: -200,
      windModificationFactor: 1.1,
      maturationYears: 5,
      degradationRate: 1,
    },
    cost: {
      capitalCostPerSqm: COST_PARAMETERS.greenSpacePerSqm,
      maintenanceCostPerSqm: 50,
      implementationMonths: 12,
      lifespanYears: 100,
    },
    coBenefits: {
      airQualityImprovement: 9,
      stormwaterCapacity: 60,
      carbonSequestration: 15,
      biodiversityIndex: 10,
      socialValue: 10,
      energySavings: 8,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8', 'LCZ9', 'LCZ10'],
    minCoverage: 2,
    maxCoverage: 25,
    isScalable: true,
  },

  street_trees: {
    id: 'int-street-trees',
    name: 'Street Tree Program',
    description: 'Linear tree planting along streets and boulevards',
    type: 'street_trees',
    category: 'vegetation',
    effectiveness: {
      maxTemperatureReduction: 3.5,
      albedoChange: 0.03,
      evapotranspirationChange: 4.0,
      shadingFactor: 0.4,
      thermalMassChange: 0,
      windModificationFactor: 0.9,
      maturationYears: 8,
      degradationRate: 1,
    },
    cost: {
      capitalCostPerSqm: 45,
      maintenanceCostPerSqm: 12,
      implementationMonths: 4,
      lifespanYears: 40,
    },
    coBenefits: {
      airQualityImprovement: 7,
      stormwaterCapacity: 20,
      carbonSequestration: 18,
      biodiversityIndex: 6,
      socialValue: 8,
      energySavings: 10,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8'],
    minCoverage: 5,
    maxCoverage: 35,
    isScalable: true,
  },

  // ----------------------------------------------------------------------------
  // SURFACE INTERVENTIONS
  // ----------------------------------------------------------------------------
  cool_roof: {
    id: 'int-cool-roof',
    name: 'Cool Roof Coating',
    description: 'High-albedo reflective coatings for building rooftops',
    type: 'cool_roof',
    category: 'surface',
    effectiveness: {
      maxTemperatureReduction: INTERVENTION_EFFECTIVENESS.coolRoof.maxEffectiveness,
      albedoChange: INTERVENTION_EFFECTIVENESS.coolRoof.albedoIncrease,
      evapotranspirationChange: 0,
      shadingFactor: 0,
      thermalMassChange: 0,
      windModificationFactor: 1.0,
      maturationYears: 0,
      degradationRate: 5,
    },
    cost: {
      capitalCostPerSqm: COST_PARAMETERS.coolRoofPerSqm,
      maintenanceCostPerSqm: 25,
      implementationMonths: 1,
      lifespanYears: 15,
    },
    coBenefits: {
      airQualityImprovement: 1,
      stormwaterCapacity: 0,
      carbonSequestration: 0,
      biodiversityIndex: 0,
      socialValue: 3,
      energySavings: 35,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8', 'LCZ10'],
    minCoverage: 10,
    maxCoverage: 80,
    isScalable: true,
  },

  cool_pavement: {
    id: 'int-cool-pavement',
    name: 'Cool Pavement',
    description: 'Reflective or permeable pavement materials',
    type: 'cool_pavement',
    category: 'surface',
    effectiveness: {
      maxTemperatureReduction: INTERVENTION_EFFECTIVENESS.coolPavement.maxEffectiveness,
      albedoChange: INTERVENTION_EFFECTIVENESS.coolPavement.albedoIncrease,
      evapotranspirationChange: 0,
      shadingFactor: 0,
      thermalMassChange: -100,
      windModificationFactor: 1.0,
      maturationYears: 0,
      degradationRate: 3,
    },
    cost: {
      capitalCostPerSqm: COST_PARAMETERS.coolPavementPerSqm,
      maintenanceCostPerSqm: 30,
      implementationMonths: 2,
      lifespanYears: 20,
    },
    coBenefits: {
      airQualityImprovement: 2,
      stormwaterCapacity: 35,
      carbonSequestration: 0,
      biodiversityIndex: 1,
      socialValue: 4,
      energySavings: 5,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8', 'LCZ10'],
    minCoverage: 10,
    maxCoverage: 70,
    isScalable: true,
  },

  permeable_pavement: {
    id: 'int-permeable-pavement',
    name: 'Permeable Pavement',
    description: 'Porous pavement allowing water infiltration',
    type: 'permeable_pavement',
    category: 'surface',
    effectiveness: {
      maxTemperatureReduction: 1.8,
      albedoChange: 0.1,
      evapotranspirationChange: 2.5,
      shadingFactor: 0,
      thermalMassChange: -150,
      windModificationFactor: 1.0,
      maturationYears: 0,
      degradationRate: 4,
    },
    cost: {
      capitalCostPerSqm: 650,
      maintenanceCostPerSqm: 40,
      implementationMonths: 3,
      lifespanYears: 25,
    },
    coBenefits: {
      airQualityImprovement: 2,
      stormwaterCapacity: 80,
      carbonSequestration: 0,
      biodiversityIndex: 2,
      socialValue: 5,
      energySavings: 3,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8'],
    minCoverage: 5,
    maxCoverage: 50,
    isScalable: true,
  },

  reflective_coating: {
    id: 'int-reflective-coating',
    name: 'Reflective Surface Coating',
    description: 'High-albedo coating for walls and surfaces',
    type: 'reflective_coating',
    category: 'surface',
    effectiveness: {
      maxTemperatureReduction: 1.5,
      albedoChange: 0.35,
      evapotranspirationChange: 0,
      shadingFactor: 0,
      thermalMassChange: 0,
      windModificationFactor: 1.0,
      maturationYears: 0,
      degradationRate: 8,
    },
    cost: {
      capitalCostPerSqm: 180,
      maintenanceCostPerSqm: 20,
      implementationMonths: 1,
      lifespanYears: 10,
    },
    coBenefits: {
      airQualityImprovement: 0,
      stormwaterCapacity: 0,
      carbonSequestration: 0,
      biodiversityIndex: 0,
      socialValue: 4,
      energySavings: 20,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8', 'LCZ10'],
    minCoverage: 10,
    maxCoverage: 60,
    isScalable: true,
  },

  // ----------------------------------------------------------------------------
  // WATER INTERVENTIONS
  // ----------------------------------------------------------------------------
  water_body: {
    id: 'int-water-body',
    name: 'Urban Water Body',
    description: 'Ponds, lakes, and water features for evaporative cooling',
    type: 'water_body',
    category: 'water',
    effectiveness: {
      maxTemperatureReduction: INTERVENTION_EFFECTIVENESS.waterFeature.maxEffectiveness,
      albedoChange: -0.05,
      evapotranspirationChange: INTERVENTION_EFFECTIVENESS.waterFeature.evaporationRate,
      shadingFactor: 0,
      thermalMassChange: 1000,
      windModificationFactor: 1.15,
      maturationYears: 1,
      degradationRate: 2,
    },
    cost: {
      capitalCostPerSqm: COST_PARAMETERS.waterFeaturePerSqm,
      maintenanceCostPerSqm: 180,
      implementationMonths: 8,
      lifespanYears: 50,
    },
    coBenefits: {
      airQualityImprovement: 4,
      stormwaterCapacity: 100,
      carbonSequestration: 2,
      biodiversityIndex: 8,
      socialValue: 9,
      energySavings: 5,
    },
    suitableLCZs: ['LCZ4', 'LCZ5', 'LCZ6', 'LCZ9', 'LCZA', 'LCZB'],
    minCoverage: 1,
    maxCoverage: 10,
    isScalable: false,
  },

  fountain: {
    id: 'int-fountain',
    name: 'Urban Fountains',
    description: 'Decorative fountains with evaporative cooling effect',
    type: 'fountain',
    category: 'water',
    effectiveness: {
      maxTemperatureReduction: 2.0,
      albedoChange: 0,
      evapotranspirationChange: 5.0,
      shadingFactor: 0,
      thermalMassChange: 100,
      windModificationFactor: 1.05,
      maturationYears: 0,
      degradationRate: 3,
    },
    cost: {
      capitalCostPerSqm: 4500,
      maintenanceCostPerSqm: 350,
      implementationMonths: 4,
      lifespanYears: 25,
    },
    coBenefits: {
      airQualityImprovement: 3,
      stormwaterCapacity: 0,
      carbonSequestration: 0,
      biodiversityIndex: 2,
      socialValue: 8,
      energySavings: 2,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5'],
    minCoverage: 0.1,
    maxCoverage: 2,
    isScalable: false,
  },

  misting_system: {
    id: 'int-misting-system',
    name: 'Public Misting Systems',
    description: 'High-pressure misting for pedestrian cooling',
    type: 'misting_system',
    category: 'water',
    effectiveness: {
      maxTemperatureReduction: 2.5,
      albedoChange: 0,
      evapotranspirationChange: 3.5,
      shadingFactor: 0,
      thermalMassChange: 0,
      windModificationFactor: 1.0,
      maturationYears: 0,
      degradationRate: 5,
    },
    cost: {
      capitalCostPerSqm: 850,
      maintenanceCostPerSqm: 120,
      implementationMonths: 2,
      lifespanYears: 15,
    },
    coBenefits: {
      airQualityImprovement: 2,
      stormwaterCapacity: 0,
      carbonSequestration: 0,
      biodiversityIndex: 0,
      socialValue: 6,
      energySavings: 0,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ8'],
    minCoverage: 0.5,
    maxCoverage: 5,
    isScalable: true,
  },

  rainwater_harvesting: {
    id: 'int-rainwater-harvesting',
    name: 'Rainwater Harvesting',
    description: 'Collection systems for urban cooling and reuse',
    type: 'rainwater_harvesting',
    category: 'water',
    effectiveness: {
      maxTemperatureReduction: 0.8,
      albedoChange: 0,
      evapotranspirationChange: 1.5,
      shadingFactor: 0,
      thermalMassChange: 200,
      windModificationFactor: 1.0,
      maturationYears: 0,
      degradationRate: 2,
    },
    cost: {
      capitalCostPerSqm: 450,
      maintenanceCostPerSqm: 25,
      implementationMonths: 3,
      lifespanYears: 30,
    },
    coBenefits: {
      airQualityImprovement: 1,
      stormwaterCapacity: 90,
      carbonSequestration: 0,
      biodiversityIndex: 3,
      socialValue: 6,
      energySavings: 8,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ7', 'LCZ8', 'LCZ9', 'LCZ10'],
    minCoverage: 5,
    maxCoverage: 40,
    isScalable: true,
  },

  // ----------------------------------------------------------------------------
  // URBAN DESIGN INTERVENTIONS
  // ----------------------------------------------------------------------------
  ventilation_corridor: {
    id: 'int-ventilation-corridor',
    name: 'Ventilation Corridor',
    description: 'Urban design for improved air flow and heat dispersal',
    type: 'ventilation_corridor',
    category: 'urban_design',
    effectiveness: {
      maxTemperatureReduction: 1.5,
      albedoChange: 0,
      evapotranspirationChange: 0,
      shadingFactor: 0,
      thermalMassChange: 0,
      windModificationFactor: 1.35,
      maturationYears: 2,
      degradationRate: 0,
    },
    cost: {
      capitalCostPerSqm: 150,
      maintenanceCostPerSqm: 10,
      implementationMonths: 24,
      lifespanYears: 100,
    },
    coBenefits: {
      airQualityImprovement: 7,
      stormwaterCapacity: 10,
      carbonSequestration: 0,
      biodiversityIndex: 3,
      socialValue: 6,
      energySavings: 12,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5'],
    minCoverage: 2,
    maxCoverage: 15,
    isScalable: false,
  },

  shade_structure: {
    id: 'int-shade-structure',
    name: 'Urban Shade Structures',
    description: 'Canopies and shade structures in public spaces',
    type: 'shade_structure',
    category: 'urban_design',
    effectiveness: {
      maxTemperatureReduction: 2.2,
      albedoChange: 0.15,
      evapotranspirationChange: 0,
      shadingFactor: 0.75,
      thermalMassChange: 0,
      windModificationFactor: 0.95,
      maturationYears: 0,
      degradationRate: 2,
    },
    cost: {
      capitalCostPerSqm: 1800,
      maintenanceCostPerSqm: 80,
      implementationMonths: 4,
      lifespanYears: 25,
    },
    coBenefits: {
      airQualityImprovement: 0,
      stormwaterCapacity: 0,
      carbonSequestration: 0,
      biodiversityIndex: 0,
      socialValue: 8,
      energySavings: 8,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6', 'LCZ8'],
    minCoverage: 1,
    maxCoverage: 20,
    isScalable: true,
  },

  building_setback: {
    id: 'int-building-setback',
    name: 'Building Setback Regulation',
    description: 'Increased building setbacks for better ventilation',
    type: 'building_setback',
    category: 'urban_design',
    effectiveness: {
      maxTemperatureReduction: 0.8,
      albedoChange: 0,
      evapotranspirationChange: 0,
      shadingFactor: 0,
      thermalMassChange: 0,
      windModificationFactor: 1.2,
      maturationYears: 5,
      degradationRate: 0,
    },
    cost: {
      capitalCostPerSqm: 0, // Regulatory, no direct cost
      maintenanceCostPerSqm: 0,
      implementationMonths: 36,
      lifespanYears: 100,
    },
    coBenefits: {
      airQualityImprovement: 4,
      stormwaterCapacity: 15,
      carbonSequestration: 0,
      biodiversityIndex: 2,
      socialValue: 5,
      energySavings: 6,
    },
    suitableLCZs: ['LCZ1', 'LCZ2', 'LCZ3', 'LCZ4', 'LCZ5', 'LCZ6'],
    minCoverage: 10,
    maxCoverage: 100,
    isScalable: false,
  },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get intervention definition by type
 */
export function getInterventionByType(type: InterventionType): InterventionDefinition {
  return INTERVENTION_DEFINITIONS[type];
}

/**
 * Get all interventions in a category
 */
export function getInterventionsByCategory(category: string): InterventionDefinition[] {
  return Object.values(INTERVENTION_DEFINITIONS).filter(i => i.category === category);
}

/**
 * Get interventions suitable for a given LCZ
 */
export function getInterventionsForLCZ(lcz: string): InterventionDefinition[] {
  return Object.values(INTERVENTION_DEFINITIONS).filter(i => 
    i.suitableLCZs.includes(lcz)
  );
}
