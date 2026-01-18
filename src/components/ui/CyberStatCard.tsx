'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type StatTrend = 'positive' | 'negative' | 'neutral';

interface CyberStatCardProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  unit?: string;
  trend?: StatTrend;
  subtext?: string;
  icon?: ReactNode;
  compact?: boolean;
}

const CyberStatCard = forwardRef<HTMLDivElement, CyberStatCardProps>(
  (
    {
      className,
      label,
      value,
      unit,
      trend = 'neutral',
      subtext,
      icon,
      compact = false,
      ...props
    },
    ref
  ) => {
    const trendColors = {
      positive: 'var(--cyber-green)',
      negative: 'var(--cyber-magenta)',
      neutral: 'var(--cyber-cyan)',
    };

    const trendBgColors = {
      positive: 'rgba(0, 255, 157, 0.1)',
      negative: 'rgba(255, 0, 85, 0.1)',
      neutral: 'rgba(0, 234, 255, 0.1)',
    };

    const cornerColor = trendColors[trend];

    return (
      <div
        ref={ref}
        className={cn(
          'relative bg-[rgba(10,10,10,0.9)] border border-[var(--cyber-gray-400)]',
          '[clip-path:polygon(0_0,calc(100%-16px)_0,100%_16px,100%_100%,0_100%)]',
          compact ? 'p-3' : 'px-4 py-3 md:px-6 md:py-4',
          className
        )}
        {...props}
      >
        {/* Corner accent */}
        <div
          className="absolute top-0 right-0 w-4 h-4"
          style={{
            background: cornerColor,
            clipPath: 'polygon(100% 0, 0 100%, 100% 100%)',
          }}
        />

        {/* Content */}
        <div className="flex items-start gap-3">
          {/* Icon */}
          {icon && (
            <div
              className="flex-shrink-0 p-2"
              style={{
                color: cornerColor,
                background: trendBgColors[trend],
              }}
            >
              {icon}
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Label */}
            <div className="text-[10px] md:text-xs uppercase tracking-[0.15em] text-[var(--cyber-gray-200)] font-[family-name:var(--font-orbitron)] mb-1">
              {label}
            </div>

            {/* Value */}
            <div className="flex items-baseline gap-1">
              <span
                className="font-[family-name:var(--font-jetbrains)] text-2xl md:text-3xl font-bold leading-none"
                style={{ color: cornerColor }}
              >
                {value}
              </span>
              {unit && (
                <span
                  className="text-sm md:text-base font-[family-name:var(--font-jetbrains)]"
                  style={{ color: cornerColor, opacity: 0.7 }}
                >
                  {unit}
                </span>
              )}
            </div>

            {/* Subtext */}
            {subtext && (
              <div className="text-[10px] md:text-xs text-[var(--cyber-gray-300)] mt-1 font-[family-name:var(--font-mono)]">
                {subtext}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

CyberStatCard.displayName = 'CyberStatCard';

export { CyberStatCard };
