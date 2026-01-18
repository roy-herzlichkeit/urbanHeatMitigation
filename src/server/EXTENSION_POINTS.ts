/**
 * ============================================================================
 * URBAN HEAT PLANNER - EXTENSION POINTS DOCUMENTATION
 * ============================================================================
 * 
 * This file documents all extension points in the backend system.
 * Each extension point allows customization without modifying core code.
 * 
 * TABLE OF CONTENTS:
 * 1. Data Providers
 * 2. Simulation Models
 * 3. Empirical Constants
 * 4. Intervention Types
 * 5. Scenarios
 * 6. ML Model Integration
 * 7. Report Formats
 * 8. Validation Rules
 */

// ============================================================================
// 1. DATA PROVIDERS
// ============================================================================
/**
 * EXTENSION POINT: Add New Satellite/Sensor Data Sources
 * 
 * Location: src/server/data-providers/thermal-data-provider.ts
 * 
 * How to extend:
 * 
 * 1. Implement the ThermalDataProvider interface:
 * 
 *    class MyCustomProvider implements ThermalDataProvider {
 *      readonly providerId = 'my-provider';
 *      readonly providerName = 'My Custom Thermal Data';
 *      
 *      async getThermalData(request: ThermalDataRequest): Promise<ThermalDataResponse> {
 *        // Fetch data from your source
 *        const rawData = await myApiCall(request);
 *        // Transform to standard format
 *        return transformToStandardFormat(rawData);
 *      }
 *    }
 * 
 * 2. Register in createThermalDataProvider() function
 * 
 * 3. Add environment variables for API credentials:
 *    MY_PROVIDER_API_KEY=xxx
 *    MY_PROVIDER_API_URL=https://...
 * 
 * Supported Real APIs (implement these):
 * - USGS Landsat (https://earthexplorer.usgs.gov/)
 * - ESA Sentinel-3 (https://scihub.copernicus.eu/)
 * - NASA MODIS (https://modis.gsfc.nasa.gov/)
 * - Planet Labs (https://www.planet.com/)
 * - Google Earth Engine (https://earthengine.google.com/)
 */

// ============================================================================
// 2. SIMULATION MODELS
// ============================================================================
/**
 * EXTENSION POINT: Plug in Different Simulation Models
 * 
 * Location: src/server/simulation/
 * 
 * Current models:
 * - thermal-engine.ts: Physics-based UHI simulation
 * - green-cover.ts: Vegetation cooling estimation
 * 
 * How to add a new model:
 * 
 * 1. Create new file in simulation folder:
 *    src/server/simulation/my-model.ts
 * 
 * 2. Follow the pattern:
 * 
 *    export interface MyModelInput {
 *      // Define inputs
 *    }
 *    
 *    export interface MyModelOutput {
 *      // Define outputs with explainability
 *      readonly result: number;
 *      readonly calculation: CalculationBreakdown;
 *      readonly confidence: ConfidenceLevel;
 *    }
 *    
 *    export function runMyModel(input: MyModelInput): MyModelOutput {
 *      // Pure function, deterministic
 *      // Document all assumptions
 *      // Return full calculation breakdown
 *    }
 * 
 * 3. Export from simulation/index.ts
 * 
 * 4. Add to Server Actions if needed
 * 
 * Model Guidelines:
 * - Pure functions (no side effects)
 * - Deterministic (same input = same output)
 * - Transparent (show all calculations)
 * - Configurable (allow coefficient overrides)
 */

// ============================================================================
// 3. EMPIRICAL CONSTANTS
// ============================================================================
/**
 * EXTENSION POINT: Swap Empirical Constants
 * 
 * Location: Various files, exported as constants
 * 
 * Current constant locations:
 * - src/server/simulation/thermal-engine.ts
 *   - TREE_COOLING_COEFFICIENT
 *   - COOL_SURFACE_COEFFICIENT
 *   - SYNERGY_MULTIPLIER
 * 
 * - src/server/simulation/green-cover.ts
 *   - SHADING_EFFECTIVENESS
 *   - EVAPOTRANSPIRATION_COOLING
 *   - CLIMATE_EVAP_MODIFIER
 * 
 * - src/server/scenarios/scenario-comparison.ts
 *   - COOLING_COEFFICIENTS
 *   - COST_PER_PERCENT
 * 
 * How to customize for a specific city:
 * 
 * 1. Create city-specific config:
 * 
 *    // src/server/config/bhubaneswar-constants.ts
 *    export const BHUBANESWAR_COEFFICIENTS = {
 *      treeCooling: 0.052,  // Higher due to tropical climate
 *      coolSurface: 0.038,  // Higher due to high insolation
 *    };
 * 
 * 2. Pass as options to simulation functions:
 * 
 *    runSimulation(input, { 
 *      coefficients: BHUBANESWAR_COEFFICIENTS 
 *    });
 * 
 * 3. Document calibration source:
 *    // Calibrated from: [Local study reference]
 *    // Date: [Calibration date]
 *    // Validation: [R², RMSE, etc.]
 */

// ============================================================================
// 4. INTERVENTION TYPES
// ============================================================================
/**
 * EXTENSION POINT: Add New Intervention Types
 * 
 * Location: src/server/scenarios/scenario-engine.ts
 * 
 * Current interventions in InterventionParameters:
 * - treeCanopyIncreasePercent
 * - coolSurfaceIncreasePercent
 * - greenSpaceIncreasePercent
 * - greenRoofAdoptionPercent
 * - coolPavementPercent
 * - blueInfrastructurePercent
 * 
 * How to add a new intervention:
 * 
 * 1. Add to InterventionParameters interface:
 * 
 *    interface InterventionParameters {
 *      ...existing,
 *      readonly verticalGardenPercent: number;
 *    }
 * 
 * 2. Add cooling coefficient:
 * 
 *    const COOLING_COEFFICIENTS = {
 *      ...existing,
 *      verticalGardenPercent: 0.020, // °C per 1%
 *    };
 * 
 * 3. Update scenarios to include new intervention:
 * 
 *    const GREEN_EXPANSION: ScenarioDefinition = {
 *      interventions: {
 *        ...existing,
 *        verticalGardenPercent: 5,
 *      }
 *    };
 * 
 * 4. Add to simulation engine:
 *    - Add calculation in thermal-engine.ts
 *    - Add explanation in explainability-generator.ts
 */

// ============================================================================
// 5. SCENARIOS
// ============================================================================
/**
 * EXTENSION POINT: Add New Predefined Scenarios
 * 
 * Location: src/server/scenarios/scenario-engine.ts
 * 
 * How to add a new scenario:
 * 
 * 1. Add to ScenarioId type:
 * 
 *    type ScenarioId = 
 *      | ...existing
 *      | 'my_new_scenario';
 * 
 * 2. Create scenario definition:
 * 
 *    const MY_NEW_SCENARIO: ScenarioDefinition = {
 *      id: 'my_new_scenario',
 *      name: 'My New Scenario',
 *      description: '...',
 *      policyContext: '...',
 *      interventions: {
 *        treeCanopyIncreasePercent: 15,
 *        // ... other interventions
 *      },
 *      timeline: {
 *        yearsToFullEffect: 10,
 *        phases: [...]
 *      },
 *      costEstimate: {...},
 *      assumptions: [...],
 *      references: [...],
 *      tags: [...]
 *    };
 * 
 * 3. Add to PREDEFINED_SCENARIOS record:
 * 
 *    export const PREDEFINED_SCENARIOS = {
 *      ...existing,
 *      my_new_scenario: MY_NEW_SCENARIO,
 *    };
 * 
 * City-Specific Scenarios:
 * - Create a separate file for each city
 * - src/server/scenarios/bhubaneswar-scenarios.ts
 * - Export city-specific presets
 */

// ============================================================================
// 6. ML MODEL INTEGRATION
// ============================================================================
/**
 * EXTENSION POINT: Plug in Machine Learning Models
 * 
 * Location: Create src/server/ml/
 * 
 * Recommended approach for ML integration:
 * 
 * 1. Create ML provider interface:
 * 
 *    interface MLModelProvider {
 *      readonly modelId: string;
 *      readonly modelVersion: string;
 *      
 *      // Run inference
 *      predict(input: MLInput): Promise<MLOutput>;
 *      
 *      // Get model explanation
 *      explain(input: MLInput): Promise<MLExplanation>;
 *      
 *      // Validate input
 *      validateInput(input: unknown): input is MLInput;
 *    }
 * 
 * 2. Implement for specific models:
 * 
 *    class TensorFlowJSProvider implements MLModelProvider {
 *      async predict(input: MLInput): Promise<MLOutput> {
 *        const model = await tf.loadLayersModel('model.json');
 *        const tensor = tf.tensor(preprocessInput(input));
 *        const prediction = model.predict(tensor);
 *        return postprocessOutput(prediction);
 *      }
 *    }
 * 
 * 3. Use as enhancement, not replacement:
 * 
 *    // Physics model remains primary
 *    const physicsResult = runPhysicsSimulation(input);
 *    
 *    // ML provides additional insights
 *    const mlInsights = await mlProvider.predict(input);
 *    
 *    // Combine with explainability
 *    return {
 *      ...physicsResult,
 *      mlEnhancement: {
 *        prediction: mlInsights,
 *        confidence: mlInsights.confidence,
 *        caveat: 'ML prediction is experimental',
 *      }
 *    };
 * 
 * IMPORTANT: ML should be EXPLAINABLE
 * - Use SHAP values or similar for feature importance
 * - Always show which features drove the prediction
 * - Provide confidence intervals
 * - Document training data and limitations
 */

// ============================================================================
// 7. REPORT FORMATS
// ============================================================================
/**
 * EXTENSION POINT: Add New Report Formats
 * 
 * Location: src/server/reports/report-generator.ts
 * 
 * Current output: JSON (PolicyReport type)
 * 
 * How to add new export formats:
 * 
 * 1. Create format-specific generator:
 * 
 *    // src/server/reports/pdf-generator.ts
 *    import { PolicyReport } from './report-generator';
 *    
 *    export async function generatePDF(report: PolicyReport): Promise<Buffer> {
 *      // Use react-pdf, puppeteer, or similar
 *    }
 * 
 * 2. Create HTML template:
 * 
 *    // src/server/reports/templates/policy-report.html
 *    // Handlebar/EJS template for report
 * 
 * 3. Add to exports:
 * 
 *    export { generatePDF } from './pdf-generator';
 *    export { generateHTML } from './html-generator';
 *    export { generateMarkdown } from './markdown-generator';
 * 
 * Report customization:
 * - City branding (logos, colors)
 * - Language localization
 * - Section selection (show/hide)
 * - Chart rendering options
 */

// ============================================================================
// 8. VALIDATION RULES
// ============================================================================
/**
 * EXTENSION POINT: Add Custom Validation Rules
 * 
 * Location: src/server/validation/input-validator.ts
 * 
 * Current validations:
 * - Range checks (min/max for percentages)
 * - Required field checks
 * - Type validation
 * 
 * How to add custom validation:
 * 
 * 1. Add validation function:
 * 
 *    function validateBhubaneswarInput(input: SimulationInput): ValidationResult {
 *      const errors: ValidationError[] = [];
 *      
 *      // City-specific rules
 *      if (input.treeCanopyIncreasePercent > 40) {
 *        errors.push({
 *          field: 'treeCanopyIncreasePercent',
 *          message: 'Bhubaneswar has limited space for >40% canopy increase',
 *          suggestion: 'Consider combining with vertical gardens'
 *        });
 *      }
 *      
 *      return { valid: errors.length === 0, errors };
 *    }
 * 
 * 2. Add to validation chain:
 * 
 *    export function validateInput(
 *      input: SimulationInput,
 *      options?: { cityId?: string }
 *    ): ValidationResult {
 *      // Base validation
 *      const baseResult = validateBaseInput(input);
 *      
 *      // City-specific validation
 *      if (options?.cityId === 'bhubaneswar') {
 *        const cityResult = validateBhubaneswarInput(input);
 *        return mergeResults(baseResult, cityResult);
 *      }
 *      
 *      return baseResult;
 *    }
 */

// ============================================================================
// SUMMARY: QUICK REFERENCE FOR EXTENSIONS
// ============================================================================
/**
 * | Extension Type      | Location                           | Interface/Type          |
 * |--------------------|------------------------------------|------------------------|
 * | Data Provider      | data-providers/                    | ThermalDataProvider    |
 * | Simulation Model   | simulation/                        | Pure functions         |
 * | Empirical Constants| Various (see section 3)            | Record<string, number> |
 * | Intervention Type  | scenarios/scenario-engine.ts       | InterventionParameters |
 * | Scenario           | scenarios/scenario-engine.ts       | ScenarioDefinition     |
 * | ML Model           | ml/ (create)                       | MLModelProvider        |
 * | Report Format      | reports/                           | PolicyReport           |
 * | Validation Rule    | validation/input-validator.ts      | ValidationResult       |
 * 
 * GUIDING PRINCIPLES:
 * 
 * 1. TRANSPARENCY FIRST
 *    - All extensions must maintain explainability
 *    - Show calculation steps, not just results
 *    - Document assumptions and limitations
 * 
 * 2. HUMAN IN THE LOOP
 *    - Extensions provide insights, not decisions
 *    - Always include confidence levels
 *    - Allow human override of recommendations
 * 
 * 3. TESTABILITY
 *    - Extensions should be pure functions where possible
 *    - Deterministic outputs for same inputs
 *    - Easy to unit test in isolation
 * 
 * 4. GRACEFUL DEGRADATION
 *    - If an extension fails, fall back to defaults
 *    - Log warnings, don't crash
 *    - Maintain core functionality
 */

export {};
