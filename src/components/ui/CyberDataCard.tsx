'use client';

import { cn } from '@/lib/utils';

interface CyberDataCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  status?: 'normal' | 'warning' | 'critical' | 'success';
  subtitle?: string;
  className?: string;
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function CyberDataCard({
  label,
  value,
  unit,
  trend,
  status = 'normal',
  subtitle,
  className,
  animated = true,
  size = 'md',
}: CyberDataCardProps) {
  const statusConfig = {
    normal: {
      color: 'var(--cyber-cyan)',
      glow: 'rgba(0, 234, 255, 0.4)',
      bgGlow: 'rgba(0, 234, 255, 0.1)',
    },
    warning: {
      color: 'var(--cyber-yellow)',
      glow: 'rgba(252, 238, 9, 0.4)',
      bgGlow: 'rgba(252, 238, 9, 0.1)',
    },
    critical: {
      color: 'var(--cyber-magenta)',
      glow: 'rgba(255, 0, 85, 0.4)',
      bgGlow: 'rgba(255, 0, 85, 0.1)',
    },
    success: {
      color: 'var(--cyber-green)',
      glow: 'rgba(0, 255, 157, 0.4)',
      bgGlow: 'rgba(0, 255, 157, 0.1)',
    },
  };

  const config = statusConfig[status];

  const sizeStyles = {
    sm: {
      padding: 'p-3',
      labelSize: 'text-[8px]',
      valueSize: 'text-xl',
      unitSize: 'text-xs',
    },
    md: {
      padding: 'p-4',
      labelSize: 'text-[10px]',
      valueSize: 'text-3xl',
      unitSize: 'text-sm',
    },
    lg: {
      padding: 'p-5',
      labelSize: 'text-xs',
      valueSize: 'text-5xl',
      unitSize: 'text-lg',
    },
  };

  const styles = sizeStyles[size];

  return (
    <div
      className={cn(
        'cyber-data-card',
        'relative',
        'bg-[rgba(10,10,10,0.9)]',
        'border border-[var(--cyber-gray-400)]',
        '[clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,12px_100%,0_calc(100%-12px))]',
        'overflow-hidden',
        styles.padding,
        className
      )}
      style={{
        borderColor: config.color,
        boxShadow: `0 0 20px ${config.bgGlow}, inset 0 0 30px ${config.bgGlow}`,
      }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${config.color}, transparent)`,
        }}
      />

      {/* Animated pulse overlay */}
      {animated && status === 'critical' && (
        <div
          className="absolute inset-0 animate-pulse pointer-events-none"
          style={{ background: config.bgGlow }}
        />
      )}

      {/* Corner accent */}
      <div
        className="absolute top-0 right-0 w-3 h-3"
        style={{
          background: config.color,
          clipPath: 'polygon(100% 0, 0 100%, 100% 100%)',
        }}
      />

      {/* Label */}
      <div
        className={cn(
          'uppercase tracking-[0.2em] mb-2',
          'font-[family-name:var(--font-orbitron)]',
          styles.labelSize
        )}
        style={{ color: 'var(--cyber-gray-200)' }}
      >
        {label}
      </div>

      {/* Value */}
      <div className="flex items-baseline gap-1">
        <span
          className={cn(
            'font-[family-name:var(--font-mono)] font-bold leading-none',
            styles.valueSize,
            animated && 'cyber-glow-text'
          )}
          style={{
            color: config.color,
            textShadow: animated ? `0 0 20px ${config.glow}, 0 0 40px ${config.glow}` : 'none',
          }}
        >
          {value}
        </span>
        {unit && (
          <span
            className={cn('font-[family-name:var(--font-mono)]', styles.unitSize)}
            style={{ color: config.color, opacity: 0.7 }}
          >
            {unit}
          </span>
        )}
        {trend && (
          <span
            className="ml-2 text-sm"
            style={{
              color: trend === 'up' ? 'var(--cyber-magenta)' : trend === 'down' ? 'var(--cyber-green)' : 'var(--cyber-gray-300)',
            }}
          >
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
          </span>
        )}
      </div>

      {/* Subtitle */}
      {subtitle && (
        <div
          className="text-[10px] mt-2 font-[family-name:var(--font-mono)]"
          style={{ color: 'var(--cyber-gray-400)' }}
        >
          {subtitle}
        </div>
      )}

      {/* Bottom animated underline */}
      {animated && (
        <div className="absolute bottom-0 left-0 right-0 h-[1px] overflow-hidden">
          <div
            className="h-full w-full animate-[shimmer_2s_infinite]"
            style={{
              background: `linear-gradient(90deg, transparent, ${config.color}, transparent)`,
            }}
          />
        </div>
      )}
    </div>
  );
}

// Compact telemetry display for multiple values
interface TelemetryItem {
  label: string;
  value: string | number;
  unit?: string;
  status?: 'normal' | 'warning' | 'critical' | 'success';
}

interface CyberTelemetryGridProps {
  items: TelemetryItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}

export function CyberTelemetryGrid({
  items,
  columns = 2,
  className,
}: CyberTelemetryGridProps) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  };

  return (
    <div
      className={cn(
        'cyber-telemetry-grid',
        'grid gap-3',
        gridCols[columns],
        className
      )}
    >
      {items.map((item, index) => (
        <CyberDataCard
          key={index}
          label={item.label}
          value={item.value}
          unit={item.unit}
          status={item.status}
          size="sm"
        />
      ))}
    </div>
  );
}
