'use client';

import { cn } from '@/lib/utils';

interface CyberProgressProps {
  value: number;
  max?: number;
  className?: string;
  variant?: 'gradient' | 'cyan' | 'yellow' | 'magenta';
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
}

export function CyberProgress({
  value,
  max = 100,
  className,
  variant = 'gradient',
  showLabel = false,
  label,
  animated = true,
}: CyberProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const barColors = {
    gradient: 'linear-gradient(90deg, var(--cyber-cyan), var(--cyber-yellow))',
    cyan: 'var(--cyber-cyan)',
    yellow: 'var(--cyber-yellow)',
    magenta: 'var(--cyber-magenta)',
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Label */}
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-2">
          {label && (
            <span className="text-xs uppercase tracking-[0.1em] text-[var(--cyber-gray-200)] font-[family-name:var(--font-orbitron)]">
              {label}
            </span>
          )}
          {showLabel && (
            <span className="text-xs font-[family-name:var(--font-mono)] text-[var(--cyber-cyan)]">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}

      {/* Track */}
      <div className="relative w-full h-2 bg-[var(--cyber-gray-500)] overflow-hidden">
        {/* Fill */}
        <div
          className="h-full transition-all duration-300 ease-out"
          style={{
            width: `${percentage}%`,
            background: barColors[variant],
          }}
        />

        {/* Shimmer effect */}
        {animated && (
          <div
            className="absolute top-0 left-0 right-0 bottom-0 animate-[shimmer_2s_infinite]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
            }}
          />
        )}
      </div>
    </div>
  );
}
