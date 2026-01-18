/**
 * Test file for the thermal simulation engine
 * Run with: npx tsx src/server/__tests__/thermal-engine.test.ts
 */

import {
  runThermalSimulation,
  simulateWithValidation,
  validateInput,
  DEFAULT_MODEL_CONFIG,
} from '../simulation/thermal-engine';
import type { SimulationInput } from '../types/simulation-core';

console.log('🧪 Testing Thermal Simulation Engine\n');

// ============================================================================
// Test 1: Basic Simulation
// ============================================================================
console.log('=== Test 1: Basic Simulation ===');

const basicInput: SimulationInput = {
  treeCanopyIncreasePercent: 25,
  coolSurfaceIncreasePercent: 30,
  urbanDensityIndex: 0.6,
};

const result1 = runThermalSimulation(basicInput);

console.log('Input:', basicInput);
console.log('Temperature Delta:', result1.estimatedTemperatureDelta, '°C');
console.log('Confidence Range:', {
  lower: result1.confidenceRange.lower,
  central: result1.confidenceRange.central,
  upper: result1.confidenceRange.upper,
  level: `${result1.confidenceRange.confidenceLevel}%`,
});
console.log('Effect Breakdown:');
console.log('  - Tree Canopy:', result1.effectBreakdown.treeCanopyEffect, '°C');
console.log('  - Cool Surface:', result1.effectBreakdown.coolSurfaceEffect, '°C');
console.log('  - Urban Density (baseline UHI):', result1.effectBreakdown.urbanDensityEffect, '°C');
console.log('  - Synergy:', result1.effectBreakdown.synergyEffect, '°C');
console.log('  - Total:', result1.effectBreakdown.totalEffect, '°C');
console.log('Assumptions Count:', result1.assumptions.length);
console.log('Model Version:', result1.metadata.modelVersion);
console.log('Computation Time:', result1.metadata.computationTimeMs.toFixed(3), 'ms');
console.log('Reliability Score:', result1.uncertainty.reliabilityScore);
console.log();

// ============================================================================
// Test 2: Input Validation (Invalid)
// ============================================================================
console.log('=== Test 2: Input Validation (Invalid) ===');

const invalidInput = {
  treeCanopyIncreasePercent: 'not a number',
  coolSurfaceIncreasePercent: 150, // Out of range
  urbanDensityIndex: -0.5, // Out of range
};

const validation = validateInput(invalidInput);
console.log('Input:', invalidInput);
console.log('Valid:', validation.valid);
if (!validation.valid) {
  console.log('Errors:');
  validation.errors.forEach((e, i) => {
    console.log(`  ${i + 1}. ${e.field}: ${e.message} (received: ${e.receivedValue})`);
  });
}
console.log();

// ============================================================================
// Test 3: Simulation with Validation
// ============================================================================
console.log('=== Test 3: Simulation with Validation ===');

const validResult = simulateWithValidation(basicInput);
console.log('Success:', validResult.success);
if (validResult.success) {
  console.log('Temperature Delta:', validResult.output.estimatedTemperatureDelta, '°C');
}
console.log();

// ============================================================================
// Test 4: Edge Cases
// ============================================================================
console.log('=== Test 4: Edge Cases ===');

// No interventions
const noInterventions: SimulationInput = {
  treeCanopyIncreasePercent: 0,
  coolSurfaceIncreasePercent: 0,
  urbanDensityIndex: 0.5,
};
const result4a = runThermalSimulation(noInterventions);
console.log('No interventions:', result4a.estimatedTemperatureDelta, '°C (should be 0)');

// Maximum interventions
const maxInterventions: SimulationInput = {
  treeCanopyIncreasePercent: 50,
  coolSurfaceIncreasePercent: 100,
  urbanDensityIndex: 0.8,
};
const result4b = runThermalSimulation(maxInterventions);
console.log('Max interventions:', result4b.estimatedTemperatureDelta, '°C');
console.log('  Synergy effect:', result4b.effectBreakdown.synergyEffect, '°C');
console.log();

// ============================================================================
// Test 5: Assumptions Sample
// ============================================================================
console.log('=== Test 5: Sample Assumptions ===');
const sampleAssumptions = result1.assumptions.slice(0, 3);
sampleAssumptions.forEach((a) => {
  console.log(`[${a.id}] ${a.category.toUpperCase()}`);
  console.log(`  Description: ${a.description}`);
  console.log(`  Value: ${a.value}`);
  console.log(`  Basis: ${a.basis}`);
  console.log(`  Sensitivity: ${a.sensitivity}`);
  console.log();
});

// ============================================================================
// Test 6: Determinism Check
// ============================================================================
console.log('=== Test 6: Determinism Check ===');
const r1 = runThermalSimulation(basicInput);
const r2 = runThermalSimulation(basicInput);
const identical = r1.estimatedTemperatureDelta === r2.estimatedTemperatureDelta &&
                  r1.effectBreakdown.totalEffect === r2.effectBreakdown.totalEffect;
console.log('Same inputs produce same outputs:', identical ? '✅ PASS' : '❌ FAIL');
console.log();

// ============================================================================
// Test 7: Uncertainty Sources
// ============================================================================
console.log('=== Test 7: Uncertainty Analysis ===');
console.log('Total Uncertainty:', result1.uncertainty.totalUncertainty.toFixed(3), '°C');
console.log('Uncertainty Sources:');
result1.uncertainty.sources.forEach((s) => {
  console.log(`  - ${s.name}: ${(s.varianceContribution * 100).toFixed(0)}%`);
});
console.log();

console.log('✅ All tests completed');
