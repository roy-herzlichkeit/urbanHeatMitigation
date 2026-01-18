'use client';

import { cn } from '@/lib/utils';

// Heatmap Legend Component
interface HeatmapStop {
  color: string;
  label: string;
  value: number;
}

interface CyberHeatmapLegendProps {
  title?: string;
  stops?: HeatmapStop[];
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

const defaultStops: HeatmapStop[] = [
  { color: '#00eaff', label: 'Cool', value: 25 },
  { color: '#00ff9d', label: 'Normal', value: 30 },
  { color: '#fcee09', label: 'Warm', value: 35 },
  { color: '#ff6b00', label: 'Hot', value: 40 },
  { color: '#ff0055', label: 'Extreme', value: 45 },
];

export function CyberHeatmapLegend({
  title = 'Temperature',
  stops = defaultStops,
  className,
  orientation = 'vertical',
}: CyberHeatmapLegendProps) {
  const gradientColors = stops.map((s) => s.color).join(', ');

  if (orientation === 'horizontal') {
    return (
      <div
        className={cn(
          'cyber-heatmap-legend-horizontal',
          'bg-[rgba(5,5,5,0.9)] backdrop-blur-md',
          'border border-[var(--cyber-gray-400)]',
          'p-3',
          className
        )}
      >
        {title && (
          <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--cyber-gray-200)] font-[family-name:var(--font-orbitron)] mb-2">
            {title}
          </p>
        )}
        <div
          className="h-3 w-full rounded-none"
          style={{
            background: `linear-gradient(90deg, ${gradientColors})`,
            boxShadow: '0 0 15px rgba(0, 234, 255, 0.3)',
          }}
        />
        <div className="flex justify-between mt-1">
          {stops.map((stop, index) => (
            <div key={index} className="text-center">
              <span
                className="text-[9px] font-[family-name:var(--font-mono)]"
                style={{ color: stop.color }}
              >
                {stop.value}°C
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'cyber-heatmap-legend',
        'bg-[rgba(5,5,5,0.9)] backdrop-blur-md',
        'border border-[var(--cyber-gray-400)]',
        '[clip-path:polygon(0_0,calc(100%-10px)_0,100%_10px,100%_100%,0_100%)]',
        'p-4 w-24',
        className
      )}
    >
      {/* Title */}
      {title && (
        <p className="text-[9px] uppercase tracking-[0.15em] text-[var(--cyber-gray-200)] font-[family-name:var(--font-orbitron)] mb-3 text-center">
          {title}
        </p>
      )}

      {/* Gradient Bar */}
      <div className="flex gap-2">
        <div
          className="w-3 h-32 rounded-none relative"
          style={{
            background: `linear-gradient(180deg, ${[...stops].reverse().map((s) => s.color).join(', ')})`,
            boxShadow: '0 0 20px rgba(0, 234, 255, 0.3)',
          }}
        >
          {/* Glow effect */}
          <div
            className="absolute inset-0 animate-pulse"
            style={{
              background: `linear-gradient(180deg, ${[...stops].reverse().map((s) => s.color + '40').join(', ')})`,
              filter: 'blur(4px)',
            }}
          />
        </div>

        {/* Labels */}
        <div className="flex flex-col justify-between py-0.5">
          {[...stops].reverse().map((stop, index) => (
            <div key={index} className="flex items-center gap-1">
              <span
                className="text-[9px] font-[family-name:var(--font-mono)] leading-none"
                style={{ color: stop.color }}
              >
                {stop.value}°
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Unit */}
      <p className="text-[8px] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)] mt-2 text-center">
        °CELSIUS
      </p>
    </div>
  );
}

// Heatmap Hotspot Indicator
interface HotspotProps {
  x: number;
  y: number;
  intensity: number; // 0-100
  label?: string;
  onClick?: () => void;
}

export function CyberHotspot({
  x,
  y,
  intensity,
  label,
  onClick,
}: HotspotProps) {
  // Calculate color based on intensity
  const getColor = (intensity: number) => {
    if (intensity < 25) return 'var(--cyber-cyan)';
    if (intensity < 50) return 'var(--cyber-green)';
    if (intensity < 75) return 'var(--cyber-yellow)';
    return 'var(--cyber-magenta)';
  };

  const color = getColor(intensity);
  const size = 20 + (intensity / 100) * 30; // 20-50px based on intensity

  return (
    <div
      className="cyber-hotspot absolute cursor-pointer group"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translate(-50%, -50%)',
      }}
      onClick={onClick}
    >
      {/* Outer pulse ring */}
      <div
        className="absolute rounded-full animate-ping"
        style={{
          width: size * 2,
          height: size * 2,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          background: color,
          opacity: 0.2,
        }}
      />

      {/* Middle glow */}
      <div
        className="absolute rounded-full animate-pulse"
        style={{
          width: size * 1.5,
          height: size * 1.5,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(circle, ${color}60, transparent)`,
          filter: 'blur(8px)',
        }}
      />

      {/* Core */}
      <div
        className="relative rounded-full"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${color}, ${color}80)`,
          boxShadow: `0 0 20px ${color}, 0 0 40px ${color}80`,
        }}
      />

      {/* Label tooltip */}
      {label && (
        <div
          className={cn(
            'absolute left-1/2 -translate-x-1/2 -top-8',
            'px-2 py-1',
            'bg-[rgba(5,5,5,0.9)] border border-[var(--cyber-gray-400)]',
            'text-[9px] uppercase tracking-wider whitespace-nowrap',
            'font-[family-name:var(--font-mono)]',
            'opacity-0 group-hover:opacity-100 transition-opacity'
          )}
          style={{ color }}
        >
          {label}
        </div>
      )}
    </div>
  );
}

// Mock Heatmap Overlay for demo purposes
interface CyberHeatmapOverlayProps {
  className?: string;
  hotspots?: HotspotProps[];
}

export function CyberHeatmapOverlay({
  className,
  hotspots = [],
}: CyberHeatmapOverlayProps) {
  return (
    <div
      className={cn(
        'cyber-heatmap-overlay',
        'absolute inset-0',
        'pointer-events-none',
        className
      )}
    >
      {/* Simulated heatmap gradient overlay */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `
            radial-gradient(ellipse 300px 200px at 30% 40%, rgba(255,0,85,0.6), transparent),
            radial-gradient(ellipse 200px 150px at 60% 30%, rgba(252,238,9,0.5), transparent),
            radial-gradient(ellipse 250px 180px at 70% 60%, rgba(255,107,0,0.5), transparent),
            radial-gradient(ellipse 150px 100px at 20% 70%, rgba(0,255,157,0.4), transparent),
            radial-gradient(ellipse 180px 120px at 80% 80%, rgba(0,234,255,0.4), transparent)
          `,
        }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,234,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,234,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '30px 30px',
        }}
      />

      {/* Hotspots */}
      <div className="absolute inset-0 pointer-events-auto">
        {hotspots.map((hotspot, index) => (
          <CyberHotspot key={index} {...hotspot} />
        ))}
      </div>
    </div>
  );
}
