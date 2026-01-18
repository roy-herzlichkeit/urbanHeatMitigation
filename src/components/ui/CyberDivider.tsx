'use client';

import { cn } from '@/lib/utils';

interface CyberDividerProps {
  className?: string;
  variant?: 'simple' | 'angular' | 'asymmetric' | 'hud' | 'scan' | 'bracket' | 'circuit';
  color?: 'cyan' | 'yellow' | 'magenta' | 'gradient';
  align?: 'left' | 'center' | 'right';
  animated?: boolean;
  label?: string;
}

export function CyberDivider({
  className,
  variant = 'simple',
  color = 'cyan',
  align = 'left',
  animated = false,
  label,
}: CyberDividerProps) {
  const colors = {
    cyan: 'var(--cyber-cyan)',
    yellow: 'var(--cyber-yellow)',
    magenta: 'var(--cyber-magenta)',
    gradient: 'linear-gradient(90deg, var(--cyber-cyan), var(--cyber-yellow))',
  };

  const glowColors = {
    cyan: 'rgba(0, 234, 255, 0.6)',
    yellow: 'rgba(252, 238, 9, 0.6)',
    magenta: 'rgba(255, 0, 85, 0.6)',
    gradient: 'rgba(0, 234, 255, 0.4)',
  };

  // Simple thin neon line
  if (variant === 'simple') {
    return (
      <div className={cn('relative w-full my-6', className)}>
        <div 
          className="h-px w-full"
          style={{ 
            background: colors[color],
            boxShadow: `0 0 8px ${glowColors[color]}`,
          }}
        />
        {animated && (
          <div 
            className="absolute top-0 left-0 h-px w-16 cyber-scan-line"
            style={{ background: `linear-gradient(90deg, transparent, ${colors[color]}, transparent)` }}
          />
        )}
      </div>
    );
  }

  // Angular break divider
  if (variant === 'angular') {
    return (
      <div className={cn('relative w-full h-4 my-6 flex items-center', className)}>
        {/* Left segment */}
        <div 
          className="flex-1 h-px"
          style={{ 
            background: colors[color],
            boxShadow: `0 0 6px ${glowColors[color]}`,
          }}
        />
        {/* Angular break */}
        <div className="relative w-8 h-4 mx-1">
          <svg viewBox="0 0 32 16" className="w-full h-full" preserveAspectRatio="none">
            <path
              d="M0 8 L8 8 L12 2 L20 2 L24 8 L32 8"
              fill="none"
              stroke={colors[color]}
              strokeWidth="1"
              style={{ filter: `drop-shadow(0 0 4px ${glowColors[color]})` }}
            />
          </svg>
          {/* Center diamond */}
          <div 
            className={cn(
              "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45",
              animated && "animate-pulse"
            )}
            style={{ background: colors[color], boxShadow: `0 0 8px ${glowColors[color]}` }}
          />
        </div>
        {/* Right segment */}
        <div 
          className="flex-1 h-px"
          style={{ 
            background: colors[color],
            boxShadow: `0 0 6px ${glowColors[color]}`,
          }}
        />
      </div>
    );
  }

  // Asymmetric line segments
  if (variant === 'asymmetric') {
    const alignStyles = {
      left: 'justify-start',
      center: 'justify-center',
      right: 'justify-end',
    };

    return (
      <div className={cn('relative w-full my-6', className)}>
        {/* Background faint line */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--cyber-gray-500)]" />
        
        {/* Asymmetric segments */}
        <div className={cn('relative flex items-center gap-2', alignStyles[align])}>
          <div 
            className="h-[2px] w-24"
            style={{ 
              background: colors[color],
              boxShadow: `0 0 8px ${glowColors[color]}`,
            }}
          />
          <div 
            className="w-1.5 h-1.5 rotate-45"
            style={{ background: colors[color] }}
          />
          <div 
            className="h-px w-8"
            style={{ background: colors[color] }}
          />
          <div 
            className="h-[3px] w-2"
            style={{ background: colors[color] }}
          />
          {animated && (
            <div 
              className="h-px w-12 cyber-pulse-line"
              style={{ background: colors[color] }}
            />
          )}
        </div>
      </div>
    );
  }

  // HUD-style divider with label
  if (variant === 'hud') {
    return (
      <div className={cn('relative w-full my-8 flex items-center gap-4', className)}>
        {/* Left bracket */}
        <div className="flex items-center gap-1">
          <div 
            className="w-3 h-3 border-l-2 border-t-2"
            style={{ borderColor: colors[color] }}
          />
          <div 
            className="h-[2px] w-12"
            style={{ 
              background: colors[color],
              boxShadow: `0 0 6px ${glowColors[color]}`,
            }}
          />
        </div>

        {/* Center section with optional label */}
        {label ? (
          <div className="flex items-center gap-3 px-2">
            <div 
              className="w-1 h-1 rotate-45"
              style={{ background: colors[color] }}
            />
            <span 
              className="text-[9px] uppercase tracking-[0.3em] font-[family-name:var(--font-mono)]"
              style={{ color: colors[color] }}
            >
              {label}
            </span>
            <div 
              className="w-1 h-1 rotate-45"
              style={{ background: colors[color] }}
            />
          </div>
        ) : (
          <div 
            className={cn("w-2 h-2 rotate-45", animated && "animate-pulse")}
            style={{ background: colors[color], boxShadow: `0 0 8px ${glowColors[color]}` }}
          />
        )}

        {/* Middle line */}
        <div 
          className="flex-1 h-px"
          style={{ background: `linear-gradient(90deg, ${colors[color]}, transparent)` }}
        />

        {/* Scan animation */}
        {animated && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div 
              className="h-full w-24 cyber-scan-sweep"
              style={{ 
                background: `linear-gradient(90deg, transparent, ${glowColors[color]}, transparent)`,
              }}
            />
          </div>
        )}

        {/* Right end cap */}
        <div className="flex items-center gap-1">
          <div 
            className="h-[2px] w-6"
            style={{ background: colors[color] }}
          />
          <div 
            className="w-1 h-3"
            style={{ background: colors[color] }}
          />
        </div>
      </div>
    );
  }

  // Animated scan line divider
  if (variant === 'scan') {
    return (
      <div className={cn('relative w-full h-6 my-6 overflow-hidden', className)}>
        {/* Static base line */}
        <div 
          className="absolute top-1/2 inset-x-0 h-px -translate-y-1/2"
          style={{ background: `linear-gradient(90deg, transparent 0%, ${colors[color]} 20%, ${colors[color]} 80%, transparent 100%)` }}
        />
        
        {/* Tick marks */}
        <div className="absolute top-1/2 left-[20%] -translate-y-1/2 w-px h-2" style={{ background: colors[color] }} />
        <div className="absolute top-1/2 left-[40%] -translate-y-1/2 w-px h-3" style={{ background: colors[color] }} />
        <div className="absolute top-1/2 left-[60%] -translate-y-1/2 w-px h-2" style={{ background: colors[color] }} />
        <div className="absolute top-1/2 left-[80%] -translate-y-1/2 w-px h-3" style={{ background: colors[color] }} />
        
        {/* Scanning pulse */}
        <div 
          className="absolute top-0 bottom-0 w-32 cyber-scan-pulse"
          style={{ 
            background: `linear-gradient(90deg, transparent, ${glowColors[color]}, transparent)`,
          }}
        />
        
        {/* Center indicator */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rotate-45 border"
          style={{ borderColor: colors[color], boxShadow: `0 0 10px ${glowColors[color]}` }}
        />
      </div>
    );
  }

  // Bracket divider
  if (variant === 'bracket') {
    return (
      <div className={cn('relative w-full my-8 flex items-center', className)}>
        {/* Left bracket */}
        <svg viewBox="0 0 24 24" className="w-6 h-6 flex-shrink-0">
          <path
            d="M20 4 L4 4 L4 10 L8 12 L4 14 L4 20 L20 20"
            fill="none"
            stroke={colors[color]}
            strokeWidth="1.5"
            style={{ filter: `drop-shadow(0 0 4px ${glowColors[color]})` }}
          />
        </svg>

        {/* Line with gaps */}
        <div className="flex-1 flex items-center gap-2 mx-2">
          <div className="h-px flex-1" style={{ background: colors[color] }} />
          <div className="w-1 h-1 rotate-45" style={{ background: colors[color] }} />
          <div className="h-px w-8" style={{ background: colors[color] }} />
          <div className="w-1 h-1 rotate-45" style={{ background: colors[color] }} />
          <div className="h-px flex-1" style={{ background: colors[color] }} />
        </div>

        {/* Right bracket (mirrored) */}
        <svg viewBox="0 0 24 24" className="w-6 h-6 flex-shrink-0 rotate-180">
          <path
            d="M20 4 L4 4 L4 10 L8 12 L4 14 L4 20 L20 20"
            fill="none"
            stroke={colors[color]}
            strokeWidth="1.5"
            style={{ filter: `drop-shadow(0 0 4px ${glowColors[color]})` }}
          />
        </svg>
      </div>
    );
  }

  // Circuit board style divider
  if (variant === 'circuit') {
    return (
      <div className={cn('relative w-full h-8 my-6', className)}>
        <svg viewBox="0 0 400 32" className="w-full h-full" preserveAspectRatio="none">
          {/* Main circuit path */}
          <path
            d="M0 16 L40 16 L50 8 L80 8 L90 16 L150 16 L160 24 L180 24 L190 16 L250 16 L260 8 L300 8 L310 16 L400 16"
            fill="none"
            stroke={colors[color]}
            strokeWidth="1"
            style={{ filter: `drop-shadow(0 0 3px ${glowColors[color]})` }}
          />
          
          {/* Junction dots */}
          <circle cx="50" cy="8" r="2" fill={colors[color]} />
          <circle cx="90" cy="16" r="2" fill={colors[color]} />
          <circle cx="160" cy="24" r="2" fill={colors[color]} />
          <circle cx="190" cy="16" r="3" fill={colors[color]} style={{ filter: `drop-shadow(0 0 6px ${glowColors[color]})` }} />
          <circle cx="260" cy="8" r="2" fill={colors[color]} />
          <circle cx="310" cy="16" r="2" fill={colors[color]} />
          
          {/* Decorative branches */}
          <path d="M80 8 L80 4" stroke={colors[color]} strokeWidth="1" />
          <path d="M180 24 L180 28" stroke={colors[color]} strokeWidth="1" />
          <path d="M300 8 L300 4" stroke={colors[color]} strokeWidth="1" />
        </svg>

        {/* Animated pulse traveling along circuit */}
        {animated && (
          <div 
            className="absolute top-1/2 -translate-y-1/2 w-8 h-4 cyber-circuit-pulse rounded-full"
            style={{ 
              background: `radial-gradient(ellipse, ${glowColors[color]}, transparent)`,
            }}
          />
        )}
      </div>
    );
  }

  // Default fallback
  return (
    <div className={cn('relative w-full h-px bg-[var(--cyber-gray-400)] my-4', className)}>
      <div
        className="absolute -top-[2px] left-0 w-10 h-[5px]"
        style={{ background: colors[color] }}
      />
    </div>
  );
}

// Compact divider for tight spaces
export function CyberDividerMini({
  className,
  color = 'cyan',
}: {
  className?: string;
  color?: 'cyan' | 'yellow' | 'magenta';
}) {
  const colors = {
    cyan: 'var(--cyber-cyan)',
    yellow: 'var(--cyber-yellow)',
    magenta: 'var(--cyber-magenta)',
  };

  return (
    <div className={cn('flex items-center gap-1 my-2', className)}>
      <div className="w-2 h-px" style={{ background: colors[color] }} />
      <div className="w-1 h-1 rotate-45" style={{ background: colors[color] }} />
      <div className="w-6 h-px" style={{ background: colors[color] }} />
    </div>
  );
}

// Vertical divider
export function CyberDividerVertical({
  className,
  color = 'cyan',
  height = 'h-16',
}: {
  className?: string;
  color?: 'cyan' | 'yellow' | 'magenta';
  height?: string;
}) {
  const colors = {
    cyan: 'var(--cyber-cyan)',
    yellow: 'var(--cyber-yellow)',
    magenta: 'var(--cyber-magenta)',
  };

  const glowColors = {
    cyan: 'rgba(0, 234, 255, 0.6)',
    yellow: 'rgba(252, 238, 9, 0.6)',
    magenta: 'rgba(255, 0, 85, 0.6)',
  };

  return (
    <div className={cn('relative flex flex-col items-center', height, className)}>
      <div className="w-1.5 h-1.5 rotate-45" style={{ background: colors[color] }} />
      <div 
        className="flex-1 w-px"
        style={{ 
          background: `linear-gradient(180deg, ${colors[color]}, transparent)`,
          boxShadow: `0 0 6px ${glowColors[color]}`,
        }}
      />
    </div>
  );
}
