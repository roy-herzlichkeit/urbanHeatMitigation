'use client';

import { useState, useEffect, useTransition, useCallback } from 'react';
import {
  CyberDashboard,
  CyberStatusBar,
  CyberControlPanel,
  CyberBottomBar,
  CyberMapContainer,
  CyberNav,
  CyberButton,
  CyberSlider,
  CyberDataCard,
  CyberTelemetryGrid,
  CyberHeatmapLegend,
  CyberDivider,
  BhubaneswarInteractiveMap,
  BHUBANESWAR_ZONES,
} from '@/components/ui';
import { 
  runQuickSimulationAction, 
  getCityMetricsAction,
  getHottestZones,
} from '@/server/actions';
import {
  ScenarioId,
  getAllScenarios,
  getScenario,
} from '@/server/scenarios';

// ============================================================================
// TYPES
// ============================================================================

interface SimulationState {
  avgTempReduction: number;
  uhiReduction: number;
  comfortImprovement: number;
  estimatedCostCrores: number;
  topImpactZones: Array<{ name: string; reduction: number }>;
  heatmapSummary: {
    cells: Array<{ x: number; y: number; temp: number; change: number }>;
    gridSize: number;
  };
}

interface CityMetrics {
  totalPopulation: number;
  totalAreaSqKm: number;
  zoneCount: number;
  avgUhiIntensity: number;
  avgBaselineTemp: number;
  hottestZone: { id: string; name: string; uhiIntensity: number };
  coolestZone: { id: string; name: string; uhiIntensity: number };
}

// ============================================================================
// CONSTANTS
// ============================================================================

const navItems = [
  { label: 'Home', href: '/landing' },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'Impact', href: '/impact' },
  { label: 'Demo', href: '/demo' },
];

// ============================================================================
// COMPONENT
// ============================================================================

export default function DashboardPage() {
  // Slider state
  const [treeCanopy, setTreeCanopy] = useState(25);
  const [coolRoof, setCoolRoof] = useState(15);
  const [greenSpaces, setGreenSpaces] = useState(10);

  // Scenario state
  const [selectedScenario, setSelectedScenario] = useState<ScenarioId>('business_as_usual');
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [mapDisplayMode, setMapDisplayMode] = useState<'temperature' | 'uhi' | 'cooling'>('temperature');

  // Backend data state
  const [simulationResult, setSimulationResult] = useState<SimulationState | null>(null);
  const [cityMetrics, setCityMetrics] = useState<CityMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Get all available scenarios
  const scenarios = getAllScenarios();
  const currentScenario = getScenario(selectedScenario);

  // Derived values from simulation
  const tempReduction = simulationResult?.avgTempReduction ?? 0;
  const uhiReduction = simulationResult?.uhiReduction ?? 0;
  const costEstimate = simulationResult?.estimatedCostCrores ?? 0;

  // Generate simulated cooling data for each zone based on intervention parameters
  const simulatedCooling: Record<string, number> = {};
  BHUBANESWAR_ZONES.forEach(zone => {
    // Base cooling from interventions, adjusted by zone characteristics
    const baseCooling = (treeCanopy * 0.04 + coolRoof * 0.02 + greenSpaces * 0.03);
    // Zones with higher impervious surface benefit more from cool roofs
    const imperviousBonus = zone.characteristics.imperviousSurfacePercent > 50 ? coolRoof * 0.01 : 0;
    // Zones with lower tree canopy benefit more from tree planting
    const treeBonus = zone.characteristics.treeCanopyPercent < 15 ? treeCanopy * 0.02 : 0;
    // Industrial zones need more intervention
    const landUsePenalty = zone.characteristics.landCoverType === 'industrial' ? -0.3 : 0;
    
    simulatedCooling[zone.id] = Math.max(0, baseCooling + imperviousBonus + treeBonus + landUsePenalty);
  });

  // Get the selected zone data for display
  const selectedZoneData = selectedZone 
    ? BHUBANESWAR_ZONES.find(z => z.id === selectedZone) 
    : null;

  // Dynamic status items
  const statusItems = [
    { 
      label: 'System', 
      value: isPending ? 'Computing' : 'Online', 
      status: isPending ? 'warning' as const : 'success' as const 
    },
    { label: 'Data Feed', value: 'Live', status: 'normal' as const },
    { 
      label: 'Zones', 
      value: cityMetrics?.zoneCount.toString() ?? '...', 
      status: 'normal' as const 
    },
  ];

  // Apply scenario preset when scenario changes
  const applyScenarioPreset = useCallback((scenarioId: ScenarioId) => {
    const scenario = getScenario(scenarioId);
    if (!scenario) return;
    
    const params = scenario.interventions;
    setTreeCanopy(params.treeCanopyIncrease);
    setCoolRoof(params.coolRoofAdoption);
    setGreenSpaces(params.greenSpaceAddition);
    setSelectedScenario(scenarioId);
  }, []);

  // Run simulation function
  const runSimulation = useCallback(async (tree: number, roof: number, green: number) => {
    startTransition(async () => {
      const result = await runQuickSimulationAction({
        treeCanopy: tree,
        coolRoof: roof,
        greenSpace: green,
      });
      if (result.success) {
        setSimulationResult(result.data);
      }
    });
  }, []);

  // Load initial data on mount
  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true);
      try {
        const [metricsResult] = await Promise.all([
          getCityMetricsAction(),
          getHottestZones(5),
        ]);
        if (metricsResult.success) {
          setCityMetrics(metricsResult.data);
        }
        await runSimulation(treeCanopy, coolRoof, greenSpaces);
      } catch (error) {
        console.error('Failed to load initial data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-run simulation when sliders change (debounced)
  useEffect(() => {
    if (isLoading) return;
    const timer = setTimeout(() => {
      runSimulation(treeCanopy, coolRoof, greenSpaces);
    }, 150);
    return () => clearTimeout(timer);
  }, [treeCanopy, coolRoof, greenSpaces, runSimulation, isLoading]);

  // Loading screen
  if (isLoading) {
    return (
      <CyberDashboard>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-[var(--cyber-cyan)] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-[var(--cyber-cyan)] font-[family-name:var(--font-orbitron)] uppercase tracking-wider">
              Initializing Thermal Control Core
            </p>
          </div>
        </div>
      </CyberDashboard>
    );
  }

  return (
    <CyberDashboard>
      {/* Navigation - Desktop Only */}
      <div className="hidden lg:block">
        <CyberNav items={navItems} />
      </div>

      {/* Status Bar */}
      <CyberStatusBar items={statusItems} />

      {/* Mobile Layout: Stack everything */}
      <div className="lg:hidden pt-[88px] pb-32 px-4 space-y-4">
        {/* Scenario Selector - Mobile */}
        <div className="border border-[var(--cyber-cyan)] p-3 bg-[var(--cyber-black)]/80">
          <p className="text-[9px] uppercase tracking-[0.15em] text-[var(--cyber-gray-400)] font-[family-name:var(--font-orbitron)] mb-2">
            Select Scenario
          </p>
          <select
            value={selectedScenario}
            onChange={(e) => applyScenarioPreset(e.target.value as ScenarioId)}
            className="w-full bg-[var(--cyber-black)] border border-[var(--cyber-cyan)]/50 text-[var(--cyber-cyan)] text-xs p-2 font-mono focus:outline-none focus:border-[var(--cyber-cyan)]"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Mobile Map - Interactive Bhubaneswar */}
        <div className="relative h-[45vh] min-h-[280px] border border-[var(--cyber-cyan)] overflow-hidden">
          <BhubaneswarInteractiveMap
            selectedZone={selectedZone}
            onZoneSelect={(zone) => setSelectedZone(zone?.id ?? null)}
            simulatedCooling={simulatedCooling}
            displayMode={mapDisplayMode}
            showLabels={true}
            scenarioComparison={selectedScenario !== 'business_as_usual' ? {
              name: currentScenario?.name ?? 'Scenario',
              cooling: simulatedCooling
            } : null}
          />
        </div>

        {/* Map Display Mode Toggle - Mobile */}
        <div className="flex gap-2">
          {(['temperature', 'uhi', 'cooling'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setMapDisplayMode(mode)}
              className={`flex-1 text-[9px] uppercase tracking-wider py-2 border ${
                mapDisplayMode === mode
                  ? 'border-[var(--cyber-cyan)] text-[var(--cyber-cyan)] bg-[var(--cyber-cyan)]/10'
                  : 'border-[var(--cyber-gray-700)] text-[var(--cyber-gray-400)]'
              }`}
            >
              {mode === 'temperature' ? 'Temp' : mode === 'uhi' ? 'UHI' : 'Cooling'}
            </button>
          ))}
        </div>

        {/* Selected Zone Info - Mobile */}
        {selectedZoneData && (
          <div className="border border-[var(--cyber-yellow)] p-3 bg-[var(--cyber-black)]/80">
            <p className="text-[var(--cyber-yellow)] text-xs font-[family-name:var(--font-orbitron)] mb-2">
              {selectedZoneData.name}
            </p>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div>
                <span className="text-[var(--cyber-gray-400)]">Temp:</span>
                <span className="text-[var(--cyber-red)] ml-1 font-mono">{selectedZoneData.thermal.baselineTemp}°C</span>
              </div>
              <div>
                <span className="text-[var(--cyber-gray-400)]">UHI:</span>
                <span className="text-[var(--cyber-orange)] ml-1 font-mono">+{selectedZoneData.thermal.uhiIntensity}°C</span>
              </div>
              <div>
                <span className="text-[var(--cyber-gray-400)]">Trees:</span>
                <span className="text-[var(--cyber-green)] ml-1 font-mono">{selectedZoneData.characteristics.treeCanopyPercent}%</span>
              </div>
              <div>
                <span className="text-[var(--cyber-gray-400)]">Cooling:</span>
                <span className="text-[var(--cyber-cyan)] ml-1 font-mono">-{simulatedCooling[selectedZoneData.id]?.toFixed(1) ?? '0.0'}°C</span>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Stats Cards - 2x2 Grid */}
        <div className="grid grid-cols-2 gap-3">
          <CyberDataCard
            label="Avg UHI"
            value={(cityMetrics?.avgUhiIntensity ?? 0).toFixed(1)}
            unit="°C"
            status="critical"
            size="sm"
          />
          <CyberDataCard
            label="Area"
            value={(cityMetrics?.totalAreaSqKm ?? 0).toFixed(0)}
            unit="km²"
            status="warning"
            size="sm"
          />
          <CyberDataCard
            label="Population"
            value={`${((cityMetrics?.totalPopulation ?? 0) / 1000).toFixed(0)}K`}
            status="warning"
            size="sm"
          />
          <CyberDataCard
            label="Temp Δ"
            value={(-tempReduction).toFixed(1)}
            unit="°C"
            status={tempReduction > 1.5 ? 'success' : 'normal'}
            size="sm"
          />
        </div>

        {/* Mobile Control Panel */}
        <CyberControlPanel title="Mitigation Controls">
          <div className="mb-4">
            <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--cyber-gray-300)] font-[family-name:var(--font-orbitron)] mb-3">
              Current Conditions
            </p>
            <CyberTelemetryGrid
              items={[
                { label: 'Base Temp', value: (cityMetrics?.avgBaselineTemp ?? 38.5).toFixed(1), unit: '°C', status: 'warning' },
                { label: 'UHI Index', value: (cityMetrics?.avgUhiIntensity ?? 0).toFixed(1), status: 'critical' },
                { label: 'Zones', value: (cityMetrics?.zoneCount ?? 0).toString(), status: 'normal' },
                { label: 'Cost Est.', value: costEstimate.toFixed(0), unit: 'Cr', status: 'normal' },
              ]}
            />
          </div>

          <CyberDivider color="cyan" />

          <div className="space-y-4">
            <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--cyber-gray-300)] font-[family-name:var(--font-orbitron)]">
              Simulation Parameters
            </p>

            <CyberSlider
              label="Tree Canopy"
              value={treeCanopy}
              onChange={(e) => setTreeCanopy(Number(e.target.value))}
              min={0}
              max={50}
              unit="%"
              variant="gradient"
            />

            <CyberSlider
              label="Cool Roof"
              value={coolRoof}
              onChange={(e) => setCoolRoof(Number(e.target.value))}
              min={0}
              max={100}
              unit="%"
              variant="cyan"
            />

            <CyberSlider
              label="Green Space"
              value={greenSpaces}
              onChange={(e) => setGreenSpaces(Number(e.target.value))}
              min={0}
              max={30}
              unit="%"
              variant="yellow"
            />
          </div>

          <CyberDivider color="yellow" />

          <CyberDataCard
            label="Temperature Δ"
            value={(-tempReduction).toFixed(1)}
            unit="°C"
            status={tempReduction > 1.5 ? 'success' : 'normal'}
            subtitle={`UHI Reduction: ${uhiReduction.toFixed(1)}°C`}
            size="md"
          />

          <CyberButton variant="primary" className="w-full mt-4" loading={isPending}>
            {isPending ? 'Simulating...' : 'Run Simulation'}
          </CyberButton>
        </CyberControlPanel>
      </div>

      {/* Desktop Layout: Fixed panels */}
      <div className="hidden lg:block">
        {/* Main Map Area */}
        <CyberMapContainer>
          {/* Interactive Bhubaneswar Map */}
          <BhubaneswarInteractiveMap
            selectedZone={selectedZone}
            onZoneSelect={(zone) => setSelectedZone(zone?.id ?? null)}
            simulatedCooling={simulatedCooling}
            displayMode={mapDisplayMode}
            showLabels={true}
            scenarioComparison={selectedScenario !== 'business_as_usual' ? {
              name: currentScenario?.name ?? 'Scenario',
              cooling: simulatedCooling
            } : null}
          />

          {/* Simulation Status Indicator */}
          {isPending && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[var(--cyber-black)]/90 border border-[var(--cyber-cyan)] px-4 py-2 flex items-center gap-2 z-50">
              <div className="w-3 h-3 border-2 border-[var(--cyber-cyan)] border-t-transparent rounded-full animate-spin" />
              <span className="text-[var(--cyber-cyan)] text-xs font-mono uppercase">
                Computing Thermal Model
              </span>
            </div>
          )}

          {/* Map Controls - Top Right */}
          <div className="absolute top-4 right-4 z-40 flex flex-col gap-2">
            {/* Display Mode Toggle */}
            <div className="bg-[var(--cyber-black)]/90 border border-[var(--cyber-cyan)]/50 p-2">
              <p className="text-[8px] uppercase tracking-wider text-[var(--cyber-gray-400)] mb-2">Display</p>
              <div className="flex flex-col gap-1">
                {(['temperature', 'uhi', 'cooling'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setMapDisplayMode(mode)}
                    className={`text-[9px] uppercase tracking-wider px-3 py-1 border ${
                      mapDisplayMode === mode
                        ? 'border-[var(--cyber-cyan)] text-[var(--cyber-cyan)] bg-[var(--cyber-cyan)]/10'
                        : 'border-[var(--cyber-gray-700)] text-[var(--cyber-gray-400)] hover:border-[var(--cyber-cyan)]/30'
                    }`}
                  >
                    {mode === 'temperature' ? 'Temp' : mode === 'uhi' ? 'UHI' : 'Cooling'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Selected Zone Info Panel - Bottom Left */}
          {selectedZoneData && (
            <div className="absolute bottom-4 left-4 z-40 bg-[var(--cyber-black)]/95 border border-[var(--cyber-yellow)] p-4 max-w-xs">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[var(--cyber-yellow)] text-sm font-[family-name:var(--font-orbitron)]">
                  {selectedZoneData.name}
                </p>
                <button 
                  onClick={() => setSelectedZone(null)}
                  className="text-[var(--cyber-gray-400)] hover:text-[var(--cyber-cyan)] text-xs"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[var(--cyber-gray-400)] text-[9px] uppercase">Baseline Temp</p>
                  <p className="text-[var(--cyber-red)] font-mono">{selectedZoneData.thermal.baselineTemp}°C</p>
                </div>
                <div>
                  <p className="text-[var(--cyber-gray-400)] text-[9px] uppercase">UHI Intensity</p>
                  <p className="text-[var(--cyber-orange)] font-mono">+{selectedZoneData.thermal.uhiIntensity}°C</p>
                </div>
                <div>
                  <p className="text-[var(--cyber-gray-400)] text-[9px] uppercase">Tree Canopy</p>
                  <p className="text-[var(--cyber-green)] font-mono">{selectedZoneData.characteristics.treeCanopyPercent}%</p>
                </div>
                <div>
                  <p className="text-[var(--cyber-gray-400)] text-[9px] uppercase">Impervious</p>
                  <p className="text-[var(--cyber-gray-300)] font-mono">{selectedZoneData.characteristics.imperviousSurfacePercent}%</p>
                </div>
                <div>
                  <p className="text-[var(--cyber-gray-400)] text-[9px] uppercase">Population</p>
                  <p className="text-[var(--cyber-cyan)] font-mono">{selectedZoneData.characteristics.populationDensity.toLocaleString()}/km²</p>
                </div>
                <div>
                  <p className="text-[var(--cyber-gray-400)] text-[9px] uppercase">Vulnerable</p>
                  <p className="text-[var(--cyber-yellow)] font-mono">{selectedZoneData.characteristics.vulnerablePopulationPercent}%</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-[var(--cyber-gray-700)]">
                <p className="text-[var(--cyber-gray-400)] text-[9px] uppercase mb-1">Simulated Cooling</p>
                <p className="text-[var(--cyber-cyan)] font-mono text-lg">
                  -{simulatedCooling[selectedZoneData.id]?.toFixed(2) ?? '0.00'}°C
                </p>
              </div>
            </div>
          )}
        </CyberMapContainer>

      {/* Left Control Panel */}
      <CyberControlPanel title="Thermal Control Core">
        {/* Scenario Selector */}
        <div className="mb-4">
          <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--cyber-gray-300)] font-[family-name:var(--font-orbitron)] mb-2">
            Scenario Preset
          </p>
          <select
            value={selectedScenario}
            onChange={(e) => applyScenarioPreset(e.target.value as ScenarioId)}
            className="w-full bg-[var(--cyber-black)] border border-[var(--cyber-cyan)]/50 text-[var(--cyber-cyan)] text-xs p-2 font-mono focus:outline-none focus:border-[var(--cyber-cyan)] cursor-pointer"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {currentScenario && (
            <p className="text-[9px] text-[var(--cyber-gray-400)] mt-2 leading-relaxed">
              {currentScenario.description}
            </p>
          )}
        </div>

        <CyberDivider color="cyan" />

        {/* Current Stats */}
        <div className="mb-6">
          <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--cyber-gray-300)] font-[family-name:var(--font-orbitron)] mb-3">
            Bhubaneswar Baseline
          </p>
          <CyberTelemetryGrid
            items={[
              { label: 'Base Temp', value: (cityMetrics?.avgBaselineTemp ?? 38.5).toFixed(1), unit: '°C', status: 'warning' },
              { label: 'Avg UHI', value: (cityMetrics?.avgUhiIntensity ?? 0).toFixed(1), unit: '°C', status: 'critical' },
              { label: 'Population', value: `${((cityMetrics?.totalPopulation ?? 0) / 1000000).toFixed(2)}M`, status: 'normal' },
              { label: 'Zones', value: (cityMetrics?.zoneCount ?? 0).toString(), status: 'normal' },
            ]}
          />
        </div>

        <CyberDivider color="cyan" />

        {/* Simulation Controls */}
        <div className="space-y-5">
          <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--cyber-gray-300)] font-[family-name:var(--font-orbitron)]">
            Intervention Parameters
          </p>

          <CyberSlider
            label="Tree Canopy Coverage"
            value={treeCanopy}
            onChange={(e) => setTreeCanopy(Number(e.target.value))}
            min={0}
            max={50}
            unit="%"
            variant="gradient"
          />

          <CyberSlider
            label="Cool Roof Adoption"
            value={coolRoof}
            onChange={(e) => setCoolRoof(Number(e.target.value))}
            min={0}
            max={100}
            unit="%"
            variant="cyan"
          />

          <CyberSlider
            label="Green Space Addition"
            value={greenSpaces}
            onChange={(e) => setGreenSpaces(Number(e.target.value))}
            min={0}
            max={30}
            unit="%"
            variant="yellow"
          />
        </div>

        <CyberDivider color="yellow" />

        {/* Estimated Impact */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--cyber-gray-300)] font-[family-name:var(--font-orbitron)] mb-3">
            Projected Impact
          </p>
          <CyberDataCard
            label="Temperature Δ"
            value={(-tempReduction).toFixed(1)}
            unit="°C"
            status={tempReduction > 1.5 ? 'success' : 'normal'}
            subtitle={`Est. Cost: ₹${costEstimate.toFixed(0)} Cr`}
            size="md"
          />
        </div>

        {/* Top Impact Zones */}
        {simulationResult?.topImpactZones && simulationResult.topImpactZones.length > 0 && (
          <div className="mt-4">
            <p className="text-[9px] uppercase tracking-[0.15em] text-[var(--cyber-gray-400)] font-[family-name:var(--font-orbitron)] mb-2">
              Top Impact Zones
            </p>
            <div className="space-y-1">
              {simulationResult.topImpactZones.slice(0, 3).map((zone) => (
                <div key={zone.name} className="flex justify-between text-xs">
                  <span className="text-[var(--cyber-gray-300)]">{zone.name}</span>
                  <span className="text-[var(--cyber-green)] font-mono">-{zone.reduction}°C</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4">
          <CyberButton variant="primary" className="w-full" loading={isPending}>
            {isPending ? 'Computing...' : 'Run Full Simulation'}
          </CyberButton>
        </div>
      </CyberControlPanel>

      {/* Top Stats Cards - Desktop Only */}
      <div className="hidden lg:flex fixed top-14 left-[340px] right-[140px] z-40 gap-4 px-4">
        <CyberDataCard
          label="Hottest Zone"
          value={cityMetrics?.hottestZone.uhiIntensity.toFixed(1) ?? '...'}
          unit="°C UHI"
          status="critical"
          subtitle={cityMetrics?.hottestZone.name}
          className="flex-1"
          size="sm"
        />
        <CyberDataCard
          label="Temp Reduction"
          value={(-tempReduction).toFixed(1)}
          unit="°C"
          status={tempReduction > 2 ? 'success' : tempReduction > 1 ? 'normal' : 'warning'}
          trend={tempReduction > 0 ? 'down' : undefined}
          className="flex-1"
          size="sm"
        />
        <CyberDataCard
          label="UHI Reduction"
          value={uhiReduction.toFixed(1)}
          unit="°C"
          status={uhiReduction > 2 ? 'success' : 'normal'}
          className="flex-1"
          size="sm"
        />
        <CyberDataCard
          label="Comfort Δ"
          value={`+${simulationResult?.comfortImprovement ?? 0}`}
          unit="%"
          status={simulationResult?.comfortImprovement && simulationResult.comfortImprovement > 10 ? 'success' : 'normal'}
          className="flex-1"
          size="sm"
        />
      </div>
      </div>

      {/* Bottom Bar */}
      <CyberBottomBar>
        {/* Mobile: Simplified */}
        <div className="flex lg:hidden items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 ${isPending ? 'bg-[var(--cyber-yellow)]' : 'bg-[var(--cyber-green)]'} animate-pulse`} />
            <span className="text-[9px] uppercase tracking-wider text-[var(--cyber-gray-300)] font-mono">
              {isPending ? 'Computing' : 'Live'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CyberButton variant="primary" size="sm">
              Deploy
            </CyberButton>
          </div>
        </div>

        {/* Desktop: Full controls */}
        <div className="hidden lg:flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 ${isPending ? 'bg-[var(--cyber-yellow)]' : 'bg-[var(--cyber-green)]'} animate-pulse`} />
            <span className="text-[10px] uppercase tracking-wider text-[var(--cyber-gray-300)] font-[family-name:var(--font-mono)]">
              {isPending ? 'Computing Model' : 'Simulation Ready'}
            </span>
          </div>
          <div className="text-[10px] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)]">
            Model: v1.0.0 | Zones: {cityMetrics?.zoneCount ?? '...'}
          </div>
          <div className="text-[10px] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)]">
            Location: Bhubaneswar, India • 20.2961°N, 85.8245°E
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <CyberButton variant="ghost" size="sm">
            Export Data
          </CyberButton>
          <CyberButton variant="secondary" size="sm">
            View Report
          </CyberButton>
          <CyberButton variant="primary" size="sm" loading={isPending}>
            Deploy Plan
          </CyberButton>
        </div>
      </CyberBottomBar>
    </CyberDashboard>
  );
}
