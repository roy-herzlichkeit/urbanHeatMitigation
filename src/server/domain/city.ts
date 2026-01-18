/**
 * Bhubaneswar Zone Definitions
 * Represents the urban zones of Bhubaneswar with baseline thermal characteristics
 */

import type { Zone, LocalClimateZone, LandUseType } from '../types';

// ============================================================================
// ZONE DATA FOR BHUBANESWAR
// ============================================================================

/**
 * Predefined zones for Bhubaneswar
 * Based on Bhubaneswar Development Authority (BDA) planning zones
 */
export const BHUBANESWAR_ZONES: Zone[] = [
  {
    id: 'zone-01',
    code: 'BHU-OT',
    name: 'Old Town',
    description: 'Historic temple area with dense traditional buildings',
    bounds: { north: 20.2550, south: 20.2350, east: 85.8450, west: 85.8250 },
    centroid: { latitude: 20.2450, longitude: 85.8350 },
    area: { value: 4.2, unit: 'sqkm' },
    population: 85000,
    populationDensity: 20238,
    lcz: 'LCZ3' as LocalClimateZone,
    landUse: 'mixed_use' as LandUseType,
    surface: {
      albedo: 0.18,
      thermalAdmittance: 1800,
      roughnessLength: 1.2,
      anthropogenicHeat: 35,
    },
    vegetation: {
      treeCanopyPercent: { value: 8 },
      grassCoverPercent: { value: 5 },
      leafAreaIndex: 1.2,
      avgTreeHeight: 8,
    },
    builtForm: {
      buildingDensity: { value: 65 },
      avgBuildingHeight: 9,
      imperviousSurface: { value: 78 },
      skyViewFactor: 0.35,
      streetCanopyRatio: 1.8,
    },
    baseline: {
      baselineTemperature: 40.2,
      ruralReferenceTemperature: 35,
      uhiIntensity: 5.2,
      thermalComfortIndex: 3,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-02',
    code: 'BHU-UN',
    name: 'Unit-1 to Unit-4',
    description: 'Planned residential areas with moderate density',
    bounds: { north: 20.2850, south: 20.2650, east: 85.8350, west: 85.8150 },
    centroid: { latitude: 20.2750, longitude: 85.8250 },
    area: { value: 5.8, unit: 'sqkm' },
    population: 92000,
    populationDensity: 15862,
    lcz: 'LCZ5' as LocalClimateZone,
    landUse: 'residential' as LandUseType,
    surface: {
      albedo: 0.22,
      thermalAdmittance: 1600,
      roughnessLength: 0.8,
      anthropogenicHeat: 28,
    },
    vegetation: {
      treeCanopyPercent: { value: 15 },
      grassCoverPercent: { value: 12 },
      leafAreaIndex: 2.1,
      avgTreeHeight: 10,
    },
    builtForm: {
      buildingDensity: { value: 48 },
      avgBuildingHeight: 12,
      imperviousSurface: { value: 62 },
      skyViewFactor: 0.52,
      streetCanopyRatio: 1.2,
    },
    baseline: {
      baselineTemperature: 38.5,
      ruralReferenceTemperature: 35,
      uhiIntensity: 3.5,
      thermalComfortIndex: 5,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-03',
    code: 'BHU-JN',
    name: 'Jaydev Nagar',
    description: 'Rapidly developing commercial and residential area',
    bounds: { north: 20.3050, south: 20.2850, east: 85.8250, west: 85.8050 },
    centroid: { latitude: 20.2950, longitude: 85.8150 },
    area: { value: 6.2, unit: 'sqkm' },
    population: 78000,
    populationDensity: 12581,
    lcz: 'LCZ4' as LocalClimateZone,
    landUse: 'commercial' as LandUseType,
    surface: {
      albedo: 0.20,
      thermalAdmittance: 1900,
      roughnessLength: 1.5,
      anthropogenicHeat: 45,
    },
    vegetation: {
      treeCanopyPercent: { value: 10 },
      grassCoverPercent: { value: 8 },
      leafAreaIndex: 1.5,
      avgTreeHeight: 9,
    },
    builtForm: {
      buildingDensity: { value: 55 },
      avgBuildingHeight: 18,
      imperviousSurface: { value: 72 },
      skyViewFactor: 0.38,
      streetCanopyRatio: 2.1,
    },
    baseline: {
      baselineTemperature: 39.8,
      ruralReferenceTemperature: 35,
      uhiIntensity: 4.8,
      thermalComfortIndex: 4,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-04',
    code: 'BHU-CH',
    name: 'Chandrasekharpur',
    description: 'Modern planned area with high-rise buildings',
    bounds: { north: 20.3350, south: 20.3050, east: 85.8250, west: 85.7950 },
    centroid: { latitude: 20.3200, longitude: 85.8100 },
    area: { value: 8.5, unit: 'sqkm' },
    population: 125000,
    populationDensity: 14706,
    lcz: 'LCZ4' as LocalClimateZone,
    landUse: 'residential' as LandUseType,
    surface: {
      albedo: 0.25,
      thermalAdmittance: 1700,
      roughnessLength: 2.0,
      anthropogenicHeat: 38,
    },
    vegetation: {
      treeCanopyPercent: { value: 18 },
      grassCoverPercent: { value: 15 },
      leafAreaIndex: 2.5,
      avgTreeHeight: 12,
    },
    builtForm: {
      buildingDensity: { value: 42 },
      avgBuildingHeight: 25,
      imperviousSurface: { value: 58 },
      skyViewFactor: 0.45,
      streetCanopyRatio: 1.5,
    },
    baseline: {
      baselineTemperature: 37.8,
      ruralReferenceTemperature: 35,
      uhiIntensity: 2.8,
      thermalComfortIndex: 6,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-05',
    code: 'BHU-PT',
    name: 'Patia',
    description: 'IT hub with office complexes and tech parks',
    bounds: { north: 20.3550, south: 20.3250, east: 85.8350, west: 85.8050 },
    centroid: { latitude: 20.3400, longitude: 85.8200 },
    area: { value: 7.2, unit: 'sqkm' },
    population: 68000,
    populationDensity: 9444,
    lcz: 'LCZ8' as LocalClimateZone,
    landUse: 'commercial' as LandUseType,
    surface: {
      albedo: 0.28,
      thermalAdmittance: 2000,
      roughnessLength: 0.5,
      anthropogenicHeat: 55,
    },
    vegetation: {
      treeCanopyPercent: { value: 12 },
      grassCoverPercent: { value: 20 },
      leafAreaIndex: 1.8,
      avgTreeHeight: 8,
    },
    builtForm: {
      buildingDensity: { value: 35 },
      avgBuildingHeight: 15,
      imperviousSurface: { value: 68 },
      skyViewFactor: 0.65,
      streetCanopyRatio: 0.8,
    },
    baseline: {
      baselineTemperature: 38.2,
      ruralReferenceTemperature: 35,
      uhiIntensity: 3.2,
      thermalComfortIndex: 5,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-06',
    code: 'BHU-NP',
    name: 'Nayapalli',
    description: 'Dense residential area with narrow streets',
    bounds: { north: 20.2950, south: 20.2750, east: 85.7950, west: 85.7750 },
    centroid: { latitude: 20.2850, longitude: 85.7850 },
    area: { value: 4.8, unit: 'sqkm' },
    population: 95000,
    populationDensity: 19792,
    lcz: 'LCZ2' as LocalClimateZone,
    landUse: 'residential' as LandUseType,
    surface: {
      albedo: 0.17,
      thermalAdmittance: 1850,
      roughnessLength: 1.3,
      anthropogenicHeat: 32,
    },
    vegetation: {
      treeCanopyPercent: { value: 6 },
      grassCoverPercent: { value: 4 },
      leafAreaIndex: 0.9,
      avgTreeHeight: 7,
    },
    builtForm: {
      buildingDensity: { value: 72 },
      avgBuildingHeight: 10,
      imperviousSurface: { value: 85 },
      skyViewFactor: 0.28,
      streetCanopyRatio: 2.2,
    },
    baseline: {
      baselineTemperature: 41.0,
      ruralReferenceTemperature: 35,
      uhiIntensity: 6.0,
      thermalComfortIndex: 2,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-07',
    code: 'BHU-KP',
    name: 'Khandagiri',
    description: 'Mixed area near hills with heritage sites',
    bounds: { north: 20.2650, south: 20.2450, east: 85.7850, west: 85.7650 },
    centroid: { latitude: 20.2550, longitude: 85.7750 },
    area: { value: 5.5, unit: 'sqkm' },
    population: 52000,
    populationDensity: 9455,
    lcz: 'LCZ9' as LocalClimateZone,
    landUse: 'mixed_use' as LandUseType,
    surface: {
      albedo: 0.24,
      thermalAdmittance: 1500,
      roughnessLength: 0.6,
      anthropogenicHeat: 22,
    },
    vegetation: {
      treeCanopyPercent: { value: 25 },
      grassCoverPercent: { value: 18 },
      leafAreaIndex: 3.2,
      avgTreeHeight: 15,
    },
    builtForm: {
      buildingDensity: { value: 28 },
      avgBuildingHeight: 8,
      imperviousSurface: { value: 42 },
      skyViewFactor: 0.72,
      streetCanopyRatio: 0.6,
    },
    baseline: {
      baselineTemperature: 36.5,
      ruralReferenceTemperature: 35,
      uhiIntensity: 1.5,
      thermalComfortIndex: 7,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-08',
    code: 'BHU-RS',
    name: 'Railway Station Area',
    description: 'Transportation hub with commercial activity',
    bounds: { north: 20.2750, south: 20.2550, east: 85.8450, west: 85.8250 },
    centroid: { latitude: 20.2650, longitude: 85.8350 },
    area: { value: 3.8, unit: 'sqkm' },
    population: 42000,
    populationDensity: 11053,
    lcz: 'LCZ2' as LocalClimateZone,
    landUse: 'transportation' as LandUseType,
    surface: {
      albedo: 0.15,
      thermalAdmittance: 2100,
      roughnessLength: 0.4,
      anthropogenicHeat: 48,
    },
    vegetation: {
      treeCanopyPercent: { value: 5 },
      grassCoverPercent: { value: 3 },
      leafAreaIndex: 0.6,
      avgTreeHeight: 6,
    },
    builtForm: {
      buildingDensity: { value: 58 },
      avgBuildingHeight: 8,
      imperviousSurface: { value: 88 },
      skyViewFactor: 0.55,
      streetCanopyRatio: 0.5,
    },
    baseline: {
      baselineTemperature: 41.5,
      ruralReferenceTemperature: 35,
      uhiIntensity: 6.5,
      thermalComfortIndex: 2,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-09',
    code: 'BHU-BB',
    name: 'Bapuji Nagar - Budheswari',
    description: 'Established residential neighborhood',
    bounds: { north: 20.2850, south: 20.2650, east: 85.8550, west: 85.8350 },
    centroid: { latitude: 20.2750, longitude: 85.8450 },
    area: { value: 4.5, unit: 'sqkm' },
    population: 72000,
    populationDensity: 16000,
    lcz: 'LCZ3' as LocalClimateZone,
    landUse: 'residential' as LandUseType,
    surface: {
      albedo: 0.19,
      thermalAdmittance: 1750,
      roughnessLength: 1.0,
      anthropogenicHeat: 30,
    },
    vegetation: {
      treeCanopyPercent: { value: 11 },
      grassCoverPercent: { value: 8 },
      leafAreaIndex: 1.6,
      avgTreeHeight: 9,
    },
    builtForm: {
      buildingDensity: { value: 62 },
      avgBuildingHeight: 10,
      imperviousSurface: { value: 75 },
      skyViewFactor: 0.38,
      streetCanopyRatio: 1.6,
    },
    baseline: {
      baselineTemperature: 39.5,
      ruralReferenceTemperature: 35,
      uhiIntensity: 4.5,
      thermalComfortIndex: 4,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-10',
    code: 'BHU-SK',
    name: 'Saheed Nagar - Kalpana',
    description: 'Premium commercial and residential zone',
    bounds: { north: 20.2950, south: 20.2750, east: 85.8550, west: 85.8350 },
    centroid: { latitude: 20.2850, longitude: 85.8450 },
    area: { value: 5.2, unit: 'sqkm' },
    population: 65000,
    populationDensity: 12500,
    lcz: 'LCZ5' as LocalClimateZone,
    landUse: 'commercial' as LandUseType,
    surface: {
      albedo: 0.23,
      thermalAdmittance: 1800,
      roughnessLength: 1.2,
      anthropogenicHeat: 42,
    },
    vegetation: {
      treeCanopyPercent: { value: 14 },
      grassCoverPercent: { value: 10 },
      leafAreaIndex: 1.9,
      avgTreeHeight: 11,
    },
    builtForm: {
      buildingDensity: { value: 50 },
      avgBuildingHeight: 14,
      imperviousSurface: { value: 65 },
      skyViewFactor: 0.48,
      streetCanopyRatio: 1.3,
    },
    baseline: {
      baselineTemperature: 38.8,
      ruralReferenceTemperature: 35,
      uhiIntensity: 3.8,
      thermalComfortIndex: 5,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-11',
    code: 'BHU-VS',
    name: 'VSS Nagar',
    description: 'Well-planned residential area with good infrastructure',
    bounds: { north: 20.2750, south: 20.2550, east: 85.8250, west: 85.8050 },
    centroid: { latitude: 20.2650, longitude: 85.8150 },
    area: { value: 4.0, unit: 'sqkm' },
    population: 58000,
    populationDensity: 14500,
    lcz: 'LCZ6' as LocalClimateZone,
    landUse: 'residential' as LandUseType,
    surface: {
      albedo: 0.21,
      thermalAdmittance: 1650,
      roughnessLength: 0.7,
      anthropogenicHeat: 26,
    },
    vegetation: {
      treeCanopyPercent: { value: 16 },
      grassCoverPercent: { value: 12 },
      leafAreaIndex: 2.2,
      avgTreeHeight: 10,
    },
    builtForm: {
      buildingDensity: { value: 45 },
      avgBuildingHeight: 9,
      imperviousSurface: { value: 58 },
      skyViewFactor: 0.55,
      streetCanopyRatio: 1.0,
    },
    baseline: {
      baselineTemperature: 37.5,
      ruralReferenceTemperature: 35,
      uhiIntensity: 2.5,
      thermalComfortIndex: 6,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'zone-12',
    code: 'BHU-IN',
    name: 'Industrial Area',
    description: 'Mancheswar industrial zone',
    bounds: { north: 20.3150, south: 20.2950, east: 85.8750, west: 85.8450 },
    centroid: { latitude: 20.3050, longitude: 85.8600 },
    area: { value: 9.2, unit: 'sqkm' },
    population: 35000,
    populationDensity: 3804,
    lcz: 'LCZ10' as LocalClimateZone,
    landUse: 'industrial' as LandUseType,
    surface: {
      albedo: 0.14,
      thermalAdmittance: 2200,
      roughnessLength: 0.3,
      anthropogenicHeat: 85,
    },
    vegetation: {
      treeCanopyPercent: { value: 4 },
      grassCoverPercent: { value: 5 },
      leafAreaIndex: 0.5,
      avgTreeHeight: 5,
    },
    builtForm: {
      buildingDensity: { value: 38 },
      avgBuildingHeight: 12,
      imperviousSurface: { value: 82 },
      skyViewFactor: 0.75,
      streetCanopyRatio: 0.3,
    },
    baseline: {
      baselineTemperature: 42.5,
      ruralReferenceTemperature: 35,
      uhiIntensity: 7.5,
      thermalComfortIndex: 1,
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get zone by ID
 */
export function getZoneById(id: string): Zone | undefined {
  return BHUBANESWAR_ZONES.find(z => z.id === id);
}

/**
 * Get zone by code
 */
export function getZoneByCode(code: string): Zone | undefined {
  return BHUBANESWAR_ZONES.find(z => z.code === code);
}

/**
 * Get all zone IDs
 */
export function getAllZoneIds(): string[] {
  return BHUBANESWAR_ZONES.map(z => z.id);
}

/**
 * Get zones sorted by UHI intensity (hottest first)
 */
export function getZonesByUHI(): Zone[] {
  return [...BHUBANESWAR_ZONES].sort(
    (a, b) => b.baseline.uhiIntensity - a.baseline.uhiIntensity
  );
}

/**
 * Calculate total city metrics
 */
export function getCityMetrics() {
  const totalPopulation = BHUBANESWAR_ZONES.reduce((sum, z) => sum + z.population, 0);
  const totalArea = BHUBANESWAR_ZONES.reduce((sum, z) => sum + z.area.value, 0);
  const avgUHI = BHUBANESWAR_ZONES.reduce((sum, z) => sum + z.baseline.uhiIntensity, 0) / BHUBANESWAR_ZONES.length;
  const avgTemp = BHUBANESWAR_ZONES.reduce((sum, z) => sum + z.baseline.baselineTemperature, 0) / BHUBANESWAR_ZONES.length;
  
  return {
    totalPopulation,
    totalAreaSqKm: totalArea,
    zoneCount: BHUBANESWAR_ZONES.length,
    avgUhiIntensity: avgUHI,
    avgBaselineTemp: avgTemp,
    hottestZone: getZonesByUHI()[0],
    coolestZone: getZonesByUHI()[BHUBANESWAR_ZONES.length - 1],
  };
}
