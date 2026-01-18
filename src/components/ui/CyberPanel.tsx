'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type PanelVariant = 'default' | 'cyan' | 'yellow' | 'magenta';
export type PanelCut = 'none' | 'diagonal' | 'top-right' | 'reverse';

interface CyberPanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: PanelVariant;
  cut?: PanelCut;
  children: ReactNode;
  glow?: boolean;
  withCornerDecor?: boolean;
  withTopLine?: boolean;
}

const CyberPanel = forwardRef<HTMLDivElement, CyberPanelProps>(
  (
    {
      className,
      variant = 'default',
      cut = 'diagonal',
      children,
      glow = false,
      withCornerDecor = false,
      withTopLine = true,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      relative
      bg-[rgba(10,10,10,0.85)]
      backdrop-blur-[12px]
      border
      p-4 md:p-6
    `;

    const cutStyles = {
      none: '',
      diagonal: '[clip-path:polygon(0_0,calc(100%-20px)_0,100%_20px,100%_100%,20px_100%,0_calc(100%-20px))]',
      'top-right': '[clip-path:polygon(0_0,calc(100%-20px)_0,100%_20px,100%_100%,0_100%)]',
      reverse: '[clip-path:polygon(20px_0,100%_0,100%_calc(100%-20px),calc(100%-20px)_100%,0_100%,0_20px)]',
    };

    const variantStyles = {
      default: `
        border-[var(--cyber-gray-400)]
      `,
      cyan: `
        border-[var(--cyber-cyan)]
        ${glow ? 'shadow-[0_0_10px_rgba(0,234,255,0.1),inset_0_0_30px_rgba(0,234,255,0.03)]' : ''}
      `,
      yellow: `
        border-[var(--cyber-yellow)]
        ${glow ? 'shadow-[0_0_10px_rgba(252,238,9,0.1),inset_0_0_30px_rgba(252,238,9,0.03)]' : ''}
      `,
      magenta: `
        border-[var(--cyber-magenta)]
        ${glow ? 'shadow-[0_0_10px_rgba(255,0,85,0.1),inset_0_0_30px_rgba(255,0,85,0.03)]' : ''}
      `,
    };

    const topLineColors = {
      default: 'var(--cyber-gray-400)',
      cyan: 'var(--cyber-cyan)',
      yellow: 'var(--cyber-yellow)',
      magenta: 'var(--cyber-magenta)',
    };

    return (
      <div
        ref={ref}
        className={cn(
          baseStyles,
          cutStyles[cut],
          variantStyles[variant],
          className
        )}
        {...props}
      >
        {/* Top gradient line */}
        {withTopLine && (
          <div
            className="absolute top-0 left-0 w-full h-[2px]"
            style={{
              background: `linear-gradient(90deg, transparent, ${topLineColors[variant]}, transparent)`,
            }}
          />
        )}

        {/* Corner decorations */}
        {withCornerDecor && (
          <>
            <div
              className="absolute top-0 left-0 w-5 h-5 border-l-2 border-t-2"
              style={{ borderColor: topLineColors[variant] }}
            />
            <div
              className="absolute top-0 right-0 w-5 h-5 border-r-2 border-t-2"
              style={{ borderColor: topLineColors[variant] }}
            />
            <div
              className="absolute bottom-0 left-0 w-5 h-5 border-l-2 border-b-2"
              style={{ borderColor: topLineColors[variant] }}
            />
            <div
              className="absolute bottom-0 right-0 w-5 h-5 border-r-2 border-b-2"
              style={{ borderColor: topLineColors[variant] }}
            />
          </>
        )}

        {children}
      </div>
    );
  }
);

CyberPanel.displayName = 'CyberPanel';

export { CyberPanel };
