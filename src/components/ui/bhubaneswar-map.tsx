'use client';

import { useState, useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';

// ============================================================================
// BHUBANESWAR ZONE DATA
// ============================================================================

/**
 * Bhubaneswar city zones with realistic coordinates and characteristics
 * Based on actual Bhubaneswar geography
 */
export interface BhubaneswarZone {
  id: string;
  name: string;
  code: string;
  centroid: { lat: number; lng: number };
  polygon: Array<{ lat: number; lng: number }>;
  characteristics: {
    landCoverType: string;
    treeCanopyPercent: number;
    imperviousSurfacePercent: number;
    buildingDensity: number;
    populationDensity: number;
    vulnerablePopulationPercent: number;
  };
  thermal: {
    baselineTemp: number;
    uhiIntensity: number;
    peakTemp: number;
  };
  simulatedCooling?: number;
}

export const BHUBANESWAR_ZONES: BhubaneswarZone[] = [
  {
    id: 'bbsr-001',
    name: 'Mancheswar Industrial',
    code: 'MAN',
    centroid: { lat: 20.3103, lng: 85.8408 },
    polygon: [
      { lat: 20.3200, lng: 85.8300 },
      { lat: 20.3200, lng: 85.8550 },
      { lat: 20.3000, lng: 85.8550 },
      { lat: 20.3000, lng: 85.8300 },
    ],
    characteristics: {
      landCoverType: 'industrial',
      treeCanopyPercent: 8,
      imperviousSurfacePercent: 78,
      buildingDensity: 0.55,
      populationDensity: 8500,
      vulnerablePopulationPercent: 22,
    },
    thermal: {
      baselineTemp: 39.5,
      uhiIntensity: 5.2,
      peakTemp: 46.5,
    },
  },
  {
    id: 'bbsr-002',
    name: 'Bapuji Nagar',
    code: 'BAP',
    centroid: { lat: 20.2961, lng: 85.8245 },
    polygon: [
      { lat: 20.3050, lng: 85.8150 },
      { lat: 20.3050, lng: 85.8350 },
      { lat: 20.2870, lng: 85.8350 },
      { lat: 20.2870, lng: 85.8150 },
    ],
    characteristics: {
      landCoverType: 'high_density_residential',
      treeCanopyPercent: 12,
      imperviousSurfacePercent: 72,
      buildingDensity: 0.65,
      populationDensity: 18000,
      vulnerablePopulationPercent: 28,
    },
    thermal: {
      baselineTemp: 38.8,
      uhiIntensity: 4.5,
      peakTemp: 45.2,
    },
  },
  {
    id: 'bbsr-003',
    name: 'Rasulgarh',
    code: 'RAS',
    centroid: { lat: 20.2903, lng: 85.8515 },
    polygon: [
      { lat: 20.3000, lng: 85.8420 },
      { lat: 20.3000, lng: 85.8620 },
      { lat: 20.2800, lng: 85.8620 },
      { lat: 20.2800, lng: 85.8420 },
    ],
    characteristics: {
      landCoverType: 'commercial',
      treeCanopyPercent: 10,
      imperviousSurfacePercent: 75,
      buildingDensity: 0.58,
      populationDensity: 12000,
      vulnerablePopulationPercent: 20,
    },
    thermal: {
      baselineTemp: 39.2,
      uhiIntensity: 4.8,
      peakTemp: 45.8,
    },
  },
  {
    id: 'bbsr-004',
    name: 'Saheed Nagar',
    code: 'SAH',
    centroid: { lat: 20.2847, lng: 85.8432 },
    polygon: [
      { lat: 20.2930, lng: 85.8350 },
      { lat: 20.2930, lng: 85.8520 },
      { lat: 20.2760, lng: 85.8520 },
      { lat: 20.2760, lng: 85.8350 },
    ],
    characteristics: {
      landCoverType: 'mixed_use',
      treeCanopyPercent: 18,
      imperviousSurfacePercent: 65,
      buildingDensity: 0.52,
      populationDensity: 14000,
      vulnerablePopulationPercent: 18,
    },
    thermal: {
      baselineTemp: 37.5,
      uhiIntensity: 3.8,
      peakTemp: 43.5,
    },
  },
  {
    id: 'bbsr-005',
    name: 'Chandrasekharpur',
    code: 'CSP',
    centroid: { lat: 20.3252, lng: 85.8185 },
    polygon: [
      { lat: 20.3400, lng: 85.8050 },
      { lat: 20.3400, lng: 85.8320 },
      { lat: 20.3100, lng: 85.8320 },
      { lat: 20.3100, lng: 85.8050 },
    ],
    characteristics: {
      landCoverType: 'residential',
      treeCanopyPercent: 22,
      imperviousSurfacePercent: 55,
      buildingDensity: 0.42,
      populationDensity: 10000,
      vulnerablePopulationPercent: 15,
    },
    thermal: {
      baselineTemp: 36.8,
      uhiIntensity: 3.5,
      peakTemp: 42.5,
    },
  },
  {
    id: 'bbsr-006',
    name: 'Patia',
    code: 'PAT',
    centroid: { lat: 20.3550, lng: 85.8200 },
    polygon: [
      { lat: 20.3700, lng: 85.8050 },
      { lat: 20.3700, lng: 85.8350 },
      { lat: 20.3400, lng: 85.8350 },
      { lat: 20.3400, lng: 85.8050 },
    ],
    characteristics: {
      landCoverType: 'institutional',
      treeCanopyPercent: 28,
      imperviousSurfacePercent: 48,
      buildingDensity: 0.35,
      populationDensity: 6000,
      vulnerablePopulationPercent: 12,
    },
    thermal: {
      baselineTemp: 35.5,
      uhiIntensity: 2.8,
      peakTemp: 40.5,
    },
  },
  {
    id: 'bbsr-007',
    name: 'Unit-1 (Old Town)',
    code: 'OT1',
    centroid: { lat: 20.2450, lng: 85.8350 },
    polygon: [
      { lat: 20.2550, lng: 85.8250 },
      { lat: 20.2550, lng: 85.8450 },
      { lat: 20.2350, lng: 85.8450 },
      { lat: 20.2350, lng: 85.8250 },
    ],
    characteristics: {
      landCoverType: 'heritage',
      treeCanopyPercent: 35,
      imperviousSurfacePercent: 45,
      buildingDensity: 0.48,
      populationDensity: 16000,
      vulnerablePopulationPercent: 25,
    },
    thermal: {
      baselineTemp: 35.2,
      uhiIntensity: 2.5,
      peakTemp: 39.8,
    },
  },
  {
    id: 'bbsr-008',
    name: 'Forest Park Area',
    code: 'FPA',
    centroid: { lat: 20.2758, lng: 85.8295 },
    polygon: [
      { lat: 20.2850, lng: 85.8200 },
      { lat: 20.2850, lng: 85.8400 },
      { lat: 20.2660, lng: 85.8400 },
      { lat: 20.2660, lng: 85.8200 },
    ],
    characteristics: {
      landCoverType: 'park',
      treeCanopyPercent: 65,
      imperviousSurfacePercent: 15,
      buildingDensity: 0.08,
      populationDensity: 500,
      vulnerablePopulationPercent: 5,
    },
    thermal: {
      baselineTemp: 32.5,
      uhiIntensity: 0.8,
      peakTemp: 36.0,
    },
  },
  {
    id: 'bbsr-009',
    name: 'Nayapalli',
    code: 'NAY',
    centroid: { lat: 20.3000, lng: 85.8100 },
    polygon: [
      { lat: 20.3100, lng: 85.8000 },
      { lat: 20.3100, lng: 85.8200 },
      { lat: 20.2900, lng: 85.8200 },
      { lat: 20.2900, lng: 85.8000 },
    ],
    characteristics: {
      landCoverType: 'residential',
      treeCanopyPercent: 20,
      imperviousSurfacePercent: 60,
      buildingDensity: 0.50,
      populationDensity: 12500,
      vulnerablePopulationPercent: 20,
    },
    thermal: {
      baselineTemp: 37.0,
      uhiIntensity: 3.6,
      peakTemp: 42.8,
    },
  },
  {
    id: 'bbsr-010',
    name: 'Khandagiri',
    code: 'KHD',
    centroid: { lat: 20.2550, lng: 85.7850 },
    polygon: [
      { lat: 20.2700, lng: 85.7700 },
      { lat: 20.2700, lng: 85.8000 },
      { lat: 20.2400, lng: 85.8000 },
      { lat: 20.2400, lng: 85.7700 },
    ],
    characteristics: {
      landCoverType: 'mixed_use',
      treeCanopyPercent: 30,
      imperviousSurfacePercent: 45,
      buildingDensity: 0.38,
      populationDensity: 8000,
      vulnerablePopulationPercent: 16,
    },
    thermal: {
      baselineTemp: 35.8,
      uhiIntensity: 2.8,
      peakTemp: 40.2,
    },
  },
  {
    id: 'bbsr-011',
    name: 'Jaydev Vihar',
    code: 'JDV',
    centroid: { lat: 20.2980, lng: 85.8280 },
    polygon: [
      { lat: 20.3050, lng: 85.8200 },
      { lat: 20.3050, lng: 85.8360 },
      { lat: 20.2910, lng: 85.8360 },
      { lat: 20.2910, lng: 85.8200 },
    ],
    characteristics: {
      landCoverType: 'commercial',
      treeCanopyPercent: 14,
      imperviousSurfacePercent: 70,
      buildingDensity: 0.55,
      populationDensity: 9500,
      vulnerablePopulationPercent: 18,
    },
    thermal: {
      baselineTemp: 38.2,
      uhiIntensity: 4.2,
      peakTemp: 44.5,
    },
  },
  {
    id: 'bbsr-012',
    name: 'Nandankanan Area',
    code: 'NAN',
    centroid: { lat: 20.3951, lng: 85.8243 },
    polygon: [
      { lat: 20.4100, lng: 85.8100 },
      { lat: 20.4100, lng: 85.8400 },
      { lat: 20.3800, lng: 85.8400 },
      { lat: 20.3800, lng: 85.8100 },
    ],
    characteristics: {
      landCoverType: 'forest',
      treeCanopyPercent: 75,
      imperviousSurfacePercent: 8,
      buildingDensity: 0.02,
      populationDensity: 200,
      vulnerablePopulationPercent: 5,
    },
    thermal: {
      baselineTemp: 31.0,
      uhiIntensity: -0.5,
      peakTemp: 34.5,
    },
  },
];

// ============================================================================
// MAP CONFIGURATION
// ============================================================================

const MAP_BOUNDS = {
  minLat: 20.2200,
  maxLat: 20.4200,
  minLng: 85.7500,
  maxLng: 85.8800,
};

const MAP_WIDTH = 800;
const MAP_HEIGHT = 600;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function latLngToPixel(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * MAP_WIDTH;
  const y = ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * MAP_HEIGHT;
  return { x, y };
}

function getTemperatureColor(temp: number): string {
  // Temperature scale: 30°C (cool) to 47°C (hot)
  const normalizedTemp = Math.max(0, Math.min(1, (temp - 30) / 17));
  
  if (normalizedTemp < 0.25) {
    // Cool: Green to Yellow
    return `hsl(${120 - normalizedTemp * 4 * 60}, 80%, 50%)`;
  } else if (normalizedTemp < 0.5) {
    // Warm: Yellow to Orange
    return `hsl(${60 - (normalizedTemp - 0.25) * 4 * 30}, 85%, 50%)`;
  } else if (normalizedTemp < 0.75) {
    // Hot: Orange to Red
    return `hsl(${30 - (normalizedTemp - 0.5) * 4 * 30}, 90%, 50%)`;
  } else {
    // Extreme: Red to Purple
    return `hsl(${0 - (normalizedTemp - 0.75) * 4 * 30}, 95%, 45%)`;
  }
}

function getUHIColor(uhi: number): string {
  // UHI scale: -1°C (cooling) to 6°C (severe)
  if (uhi < 0) return 'rgba(34, 197, 94, 0.7)'; // Green for cooling
  if (uhi < 2) return 'rgba(132, 204, 22, 0.7)'; // Light green
  if (uhi < 3.5) return 'rgba(250, 204, 21, 0.7)'; // Yellow
  if (uhi < 4.5) return 'rgba(249, 115, 22, 0.7)'; // Orange
  return 'rgba(239, 68, 68, 0.8)'; // Red for severe
}

// ============================================================================
// COMPONENT PROPS
// ============================================================================

export interface BhubaneswarMapProps {
  /** Simulated cooling values by zone ID */
  simulatedCooling?: Record<string, number>;
  /** Currently selected zone ID */
  selectedZone?: string | null;
  /** Callback when zone is selected */
  onZoneSelect?: (zone: BhubaneswarZone | null) => void;
  /** Display mode: temperature or UHI */
  displayMode?: 'temperature' | 'uhi' | 'cooling';
  /** Show zone labels */
  showLabels?: boolean;
  /** Custom class name */
  className?: string;
  /** Show scenario comparison overlay */
  scenarioComparison?: {
    name: string;
    cooling: Record<string, number>;
  } | null;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function BhubaneswarInteractiveMap({
  simulatedCooling = {},
  selectedZone = null,
  onZoneSelect,
  displayMode = 'temperature',
  showLabels = true,
  className,
  scenarioComparison,
}: BhubaneswarMapProps) {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Calculate zone colors and positions
  const zonesWithVisuals = useMemo(() => {
    return BHUBANESWAR_ZONES.map(zone => {
      const cooling = simulatedCooling[zone.id] ?? 0;
      const effectiveTemp = zone.thermal.baselineTemp - cooling;
      const effectiveUHI = zone.thermal.uhiIntensity - cooling * 0.8;
      
      let fillColor: string;
      switch (displayMode) {
        case 'temperature':
          fillColor = getTemperatureColor(effectiveTemp);
          break;
        case 'uhi':
          fillColor = getUHIColor(effectiveUHI);
          break;
        case 'cooling':
          fillColor = cooling > 0 
            ? `rgba(34, 197, 94, ${Math.min(0.8, cooling / 3)})`
            : 'rgba(100, 100, 100, 0.3)';
          break;
        default:
          fillColor = getTemperatureColor(effectiveTemp);
      }
      
      // Convert polygon to SVG path
      const pathPoints = zone.polygon.map(p => latLngToPixel(p.lat, p.lng));
      const pathD = pathPoints.map((p, i) => 
        `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
      ).join(' ') + ' Z';
      
      const centroidPixel = latLngToPixel(zone.centroid.lat, zone.centroid.lng);
      
      return {
        ...zone,
        effectiveTemp,
        effectiveUHI,
        cooling,
        fillColor,
        pathD,
        centroidPixel,
      };
    });
  }, [simulatedCooling, displayMode]);

  // Hover handlers
  const handleMouseEnter = useCallback((zoneId: string, event: React.MouseEvent) => {
    setHoveredZone(zoneId);
    setTooltipPos({ x: event.clientX, y: event.clientY });
  }, []);

  const handleMouseMove = useCallback((event: React.MouseEvent) => {
    setTooltipPos({ x: event.clientX, y: event.clientY });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredZone(null);
  }, []);

  const handleClick = useCallback((zone: BhubaneswarZone) => {
    onZoneSelect?.(selectedZone === zone.id ? null : zone);
  }, [onZoneSelect, selectedZone]);

  const hoveredZoneData = zonesWithVisuals.find(z => z.id === hoveredZone);

  return (
    <div className={cn('relative w-full h-full min-h-[400px]', className)}>
      {/* SVG Map */}
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="w-full h-full"
        style={{ background: 'linear-gradient(180deg, rgba(5,5,5,0.95) 0%, rgba(10,15,20,0.95) 100%)' }}
      >
        {/* Grid Lines */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0,234,255,0.08)" strokeWidth="0.5"/>
          </pattern>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Zone Polygons */}
        {zonesWithVisuals.map(zone => (
          <g key={zone.id}>
            {/* Zone Fill */}
            <path
              d={zone.pathD}
              fill={zone.fillColor}
              stroke={selectedZone === zone.id ? 'var(--cyber-cyan)' : hoveredZone === zone.id ? 'var(--cyber-yellow)' : 'rgba(0,234,255,0.3)'}
              strokeWidth={selectedZone === zone.id ? 3 : hoveredZone === zone.id ? 2 : 1}
              className="cursor-pointer transition-all duration-200"
              filter={selectedZone === zone.id || hoveredZone === zone.id ? 'url(#glow)' : undefined}
              onMouseEnter={(e) => handleMouseEnter(zone.id, e)}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onClick={() => handleClick(zone)}
            />
            
            {/* Zone Label */}
            {showLabels && (
              <text
                x={zone.centroidPixel.x}
                y={zone.centroidPixel.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none select-none"
                fill={selectedZone === zone.id ? 'var(--cyber-cyan)' : 'rgba(255,255,255,0.8)'}
                fontSize="10"
                fontFamily="var(--font-orbitron)"
                fontWeight="bold"
              >
                {zone.code}
              </text>
            )}
            
            {/* Temperature indicator */}
            {showLabels && (
              <text
                x={zone.centroidPixel.x}
                y={zone.centroidPixel.y + 14}
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none select-none"
                fill="rgba(255,255,255,0.6)"
                fontSize="8"
                fontFamily="monospace"
              >
                {zone.effectiveTemp.toFixed(1)}°C
              </text>
            )}
          </g>
        ))}
        
        {/* Major Roads (simplified) */}
        <path
          d="M 100 300 Q 400 280 700 320"
          fill="none"
          stroke="rgba(0,234,255,0.15)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M 400 50 Q 380 300 420 550"
          fill="none"
          stroke="rgba(0,234,255,0.15)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        
        {/* City Label */}
        <text
          x="50"
          y="40"
          fill="var(--cyber-cyan)"
          fontSize="14"
          fontFamily="var(--font-orbitron)"
          fontWeight="bold"
          opacity="0.8"
        >
          BHUBANESWAR
        </text>
        <text
          x="50"
          y="56"
          fill="rgba(0,234,255,0.6)"
          fontSize="9"
          fontFamily="monospace"
        >
          Smart City · Odisha · India
        </text>
        
        {/* Coordinates */}
        <text
          x={MAP_WIDTH - 10}
          y={MAP_HEIGHT - 10}
          textAnchor="end"
          fill="rgba(0,234,255,0.4)"
          fontSize="8"
          fontFamily="monospace"
        >
          20.2°N - 20.4°N · 85.75°E - 85.88°E
        </text>
      </svg>
      
      {/* Tooltip */}
      {hoveredZone && hoveredZoneData && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: tooltipPos.x + 15,
            top: tooltipPos.y + 15,
          }}
        >
          <div className="bg-[var(--cyber-black)]/95 border border-[var(--cyber-cyan)] p-3 min-w-[200px] shadow-lg shadow-cyan-500/20">
            <div className="text-[var(--cyber-cyan)] font-[family-name:var(--font-orbitron)] text-sm font-bold mb-2">
              {hoveredZoneData.name}
            </div>
            <div className="space-y-1 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-gray-400">Temperature:</span>
                <span className="text-[var(--cyber-yellow)]">
                  {hoveredZoneData.effectiveTemp.toFixed(1)}°C
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">UHI Intensity:</span>
                <span className={cn(
                  hoveredZoneData.effectiveUHI > 4 ? 'text-red-400' :
                  hoveredZoneData.effectiveUHI > 2.5 ? 'text-orange-400' :
                  'text-green-400'
                )}>
                  {hoveredZoneData.effectiveUHI > 0 ? '+' : ''}{hoveredZoneData.effectiveUHI.toFixed(1)}°C
                </span>
              </div>
              {hoveredZoneData.cooling > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Cooling Effect:</span>
                  <span className="text-green-400">-{hoveredZoneData.cooling.toFixed(1)}°C</span>
                </div>
              )}
              <div className="border-t border-gray-700 mt-2 pt-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Tree Canopy:</span>
                  <span>{hoveredZoneData.characteristics.treeCanopyPercent}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Land Type:</span>
                  <span className="capitalize">{hoveredZoneData.characteristics.landCoverType.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Vulnerable Pop:</span>
                  <span className={cn(
                    hoveredZoneData.characteristics.vulnerablePopulationPercent > 25 ? 'text-red-400' : ''
                  )}>
                    {hoveredZoneData.characteristics.vulnerablePopulationPercent}%
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[8px] text-gray-500 mt-2 italic">
              Click to select zone
            </div>
          </div>
        </div>
      )}
      
      {/* Legend */}
      <div className="absolute right-4 top-4 bg-[var(--cyber-black)]/80 border border-[var(--cyber-cyan)]/50 p-3">
        <div className="text-[10px] uppercase tracking-wider text-[var(--cyber-cyan)] font-[family-name:var(--font-orbitron)] mb-2">
          {displayMode === 'temperature' ? 'Temperature' : displayMode === 'uhi' ? 'UHI Intensity' : 'Cooling Effect'}
        </div>
        <div className="space-y-1">
          {displayMode === 'temperature' ? (
            <>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getTemperatureColor(32) }} />
                <span>{'< 32°C'}</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getTemperatureColor(36) }} />
                <span>32-36°C</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getTemperatureColor(40) }} />
                <span>36-40°C</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getTemperatureColor(44) }} />
                <span>40-44°C</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getTemperatureColor(47) }} />
                <span>{'> 44°C'}</span>
              </div>
            </>
          ) : displayMode === 'uhi' ? (
            <>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getUHIColor(-0.5) }} />
                <span>Cooling</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getUHIColor(1.5) }} />
                <span>0-2°C</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getUHIColor(3) }} />
                <span>2-3.5°C</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getUHIColor(4) }} />
                <span>3.5-4.5°C</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: getUHIColor(5.5) }} />
                <span>{'> 4.5°C'}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: 'rgba(34, 197, 94, 0.2)' }} />
                <span>0-0.5°C</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: 'rgba(34, 197, 94, 0.5)' }} />
                <span>0.5-1.5°C</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <div className="w-4 h-3" style={{ background: 'rgba(34, 197, 94, 0.8)' }} />
                <span>{'> 1.5°C'}</span>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Scenario Comparison Badge */}
      {scenarioComparison && (
        <div className="absolute left-4 bottom-4 bg-[var(--cyber-black)]/90 border border-[var(--cyber-yellow)] px-3 py-2">
          <div className="text-[10px] uppercase tracking-wider text-[var(--cyber-yellow)] font-[family-name:var(--font-orbitron)]">
            Scenario: {scenarioComparison.name}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// EXPORTS
// ============================================================================

export { BHUBANESWAR_ZONES as zones };
export type { BhubaneswarZone as Zone };
