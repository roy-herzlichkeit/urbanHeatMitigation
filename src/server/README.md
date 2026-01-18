# City Thermal Control Core - Backend Architecture

## Overview

This is the backend simulation system for the Urban Heat Island Mitigation Planner.
All code in `/server` runs exclusively on the server - never shipped to the client.

**⚠️ IMPORTANT: Read [ETHICAL_CONSIDERATIONS.ts](./ETHICAL_CONSIDERATIONS.ts) before using this system for planning purposes.**

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT (React/Next.js)                       │
│                    User selects scenario & parameters               │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      SERVER ACTIONS (actions/)                       │
│  • Type-safe entry points for client                                │
│  • Input validation via Zod schemas                                 │
│  • Error boundary & logging                                         │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│              INTEGRATED SYSTEM (integrated-system.ts)               │
│  • Orchestrates all backend modules                                 │
│  • Clean data flow from input to output                             │
│  • No circular dependencies                                         │
│  • City-scale simulation pipeline                                   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        ▼                           ▼                           ▼
┌──────────────────┐    ┌──────────────────────┐    ┌──────────────────┐
│    SCENARIOS     │    │  DATA ACQUISITION    │    │   CACHE LAYER    │
│   (scenarios/)   │    │  (data-providers/)   │    │    (cache/)      │
│ • Predefined     │    │ • ThermalDataProvider│    │ • City Memory    │
│ • Composable     │    │ • Mock for demo      │    │ • LRU eviction   │
│ • Comparable     │    │ • Real API ready     │    │ • TTL-based      │
└──────────────────┘    └──────────────────────┘    └──────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    SIMULATION ENGINE (simulation/)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │ Thermal      │  │ Intervention │  │ Green Cover              │  │
│  │ Physics      │  │ Effects      │  │ Estimation               │  │
│  │ • UHI model  │  │ • Tree cool  │  │ • Vegetation indices     │  │
│  │ • Heat index │  │ • Cool roof  │  │ • Carbon sequestration   │  │
│  │ • Comfort    │  │ • Synergy    │  │ • Water retention        │  │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    POST-PROCESSING LAYER                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │ Confidence   │  │Explainability│  │ Report Generator         │  │
│  │ Scoring      │  │ Metadata     │  │ • Executive summary      │  │
│  │ • Bands ±°C  │  │ • Key drivers│  │ • Methodology            │  │
│  │ • Level      │  │ • Factor %   │  │ • Recommendations        │  │
│  │ • Breakdown  │  │ • Zone why   │  │ • PDF-ready JSON         │  │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         DOMAIN LAYER (domain/)                       │
│  • City zones (Bhubaneswar)     • Physical constants                │
│  • Intervention definitions     • Reference climate data            │
│  • LCZ classifications          • Cost parameters                   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         TYPES (types/)                              │
│  • Shared type definitions      • Zod schemas                       │
│  • Data contracts               • Validation types                  │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow: User Input to Output

```
User Input (Sliders/Scenario)
         │
         ▼
┌─────────────────┐
│ 1. VALIDATION   │  ← Zod schemas, sanitization, constraint enforcement
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ 2. SCENARIO     │  ← Resolve predefined or compose custom scenario
│    RESOLUTION   │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ 3. DATA         │  ← ThermalDataProvider, zone data, baseline conditions
│    ACQUISITION  │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ 4. SIMULATION   │  ← Core physics calculations, intervention effects
│    ENGINE       │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ 5. ZONE         │  ← Per-zone analysis, vulnerability scoring
│    ANALYSIS     │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ 6. CONFIDENCE   │  ← Uncertainty quantification, plain language
│    SCORING      │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ 7. EXPLAINABILITY│ ← Key drivers, factor contributions, visualization
│    (optional)    │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ 8. COMPARISON   │  ← Delta calculation, rankings (if multi-scenario)
│    (optional)   │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ 9. REPORT       │  ← Policy-ready JSON for PDF export
│    (optional)   │
└─────────────────┘
         │
         ▼
Frontend Response (IntegratedSimulationResponse)
```

## Folder Structure

```
src/server/
├── actions/              # Server Actions (entry points)
│   ├── simulation.ts     # Run simulations
│   ├── zones.ts          # Zone CRUD operations
│   └── index.ts          # Exports
│
├── cache/                # City Memory Grid
│   ├── city-memory-grid.ts
│   └── index.ts
│
├── confidence/           # Uncertainty Quantification
│   ├── confidence-scoring.ts
│   └── index.ts
│
├── data/                 # Data Repository
│   ├── heat-zone-repository.ts
│   └── index.ts
│
├── data-providers/       # Thermal Data Abstraction
│   ├── thermal-data-provider.ts  # Interface + implementations
│   └── index.ts
│
├── domain/               # Domain Models & Constants
│   ├── city.ts           # Bhubaneswar zones
│   ├── interventions.ts  # Intervention definitions
│   ├── constants.ts      # Physical constants
│   └── index.ts
│
├── explainability/       # Transparent AI Decisions
│   ├── explainability-generator.ts
│   └── index.ts
│
├── ingestion/            # GeoJSON Data Ingestion
│   ├── geojson-parser.ts
│   └── index.ts
│
├── reports/              # Policymaker Outputs
│   ├── report-generator.ts
│   └── index.ts
│
├── scenarios/            # Predefined Scenarios
│   ├── scenario-engine.ts
│   ├── scenario-comparison.ts
│   └── index.ts
│
├── simulation/           # Core Simulation Engine
│   ├── thermal-engine.ts
│   ├── green-cover.ts
│   └── index.ts
│
├── types/                # Type Definitions
│   ├── simulation.ts
│   ├── zone.ts
│   └── index.ts
│
├── utils/                # Utilities
│   ├── errors.ts
│   ├── logger.ts
│   └── index.ts
│
├── validation/           # Input Validation
│   ├── schemas.ts
│   └── index.ts
│
├── __tests__/            # Test Files
│
├── integrated-system.ts  # 🔥 Main Orchestration Layer
├── EXTENSION_POINTS.ts   # Extension Documentation
├── ETHICAL_CONSIDERATIONS.ts  # ⚠️ Ethical Guidelines
├── README.md             # This file
└── index.ts              # Main exports
```

## Design Principles

1. **Deterministic Logic**: All calculations use explicit physics formulas
2. **Explainable Results**: Every output traces back to input parameters
3. **Type Safety**: Full TypeScript with Zod runtime validation
4. **No Circular Dependencies**: Clean unidirectional data flow
5. **Testable**: Pure functions, dependency injection
6. **Extensible**: Provider patterns for data sources and models
7. **Ethical**: Clear limitations and human oversight requirements

## Quick Start

```typescript
import { 
  runIntegratedSimulation,
  quickIntegratedSimulation,
  runScenario,
  validateBackendIntegration,
} from '@/server';

// 1. Quick simulation with custom parameters
const result = await quickIntegratedSimulation(
  25,  // tree canopy %
  50,  // cool roof %
  15   // green space %
);

// 2. Run a predefined scenario
const scenarioResult = await runScenario('green_expansion', {
  includeExplainability: true,
  includeReport: true,
});

// 3. Full integrated simulation with comparison
const fullResult = await runIntegratedSimulation({
  scenarioId: 'balanced_approach',
  compareWithScenarios: ['green_expansion', 'cool_surface_policy'],
  includeExplainability: true,
  includeReport: true,
});

// 4. Validate backend integration
const validation = validateBackendIntegration();
console.log('Backend valid:', validation.valid);
console.log('Modules:', validation.modules);
```

## Ethical Considerations

**This tool is for DECISION SUPPORT, not decision-making.**

Key principles documented in [ETHICAL_CONSIDERATIONS.ts](./ETHICAL_CONSIDERATIONS.ts):

1. **Model Limitations**: Empirical coefficients from specific studies may not
   generalize to all contexts without local calibration.

2. **Risk of Misuse**: Outputs are scenario analyses, not predictions. 
   Selective reporting or over-reliance can lead to poor decisions.

3. **Human Oversight**: All significant planning decisions require expert
   review, community engagement, and iterative validation.

4. **Non-Predictive Nature**: Results show "what could happen under assumptions"
   not "what will happen." Always communicate uncertainty.

## Extension Points

See [EXTENSION_POINTS.ts](./EXTENSION_POINTS.ts) for detailed documentation on:

- Adding new data providers (satellite, sensor, API)
- Creating custom simulation models
- Adjusting empirical constants for local conditions
- Defining new intervention types
- Building custom scenarios
- Integrating ML models
- Generating custom report formats

## Key Modules

### Simulation Engine
- Uses established Urban Heat Island physics formulas
- Temperature calculations based on albedo, vegetation, built density
- All coefficients are configurable constants

### Domain Models
- Bhubaneswar city zones with real geographic characteristics
- Intervention types with documented effectiveness factors
- Weather patterns based on IMD data

### Data Layer
- Repository pattern abstracts storage
- Currently in-memory, ready for PostgreSQL/Redis
- Caching layer for expensive calculations
