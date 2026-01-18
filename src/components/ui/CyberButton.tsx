'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface CyberButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  glitch?: boolean;
  loading?: boolean;
  glow?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

const CyberButton = forwardRef<HTMLButtonElement, CyberButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      children,
      glitch = false,
      loading = false,
      glow = true,
      iconLeft,
      iconRight,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          // Base styles
          'cyber-btn',
          'relative inline-flex items-center justify-center',
          'font-[family-name:var(--font-orbitron)] font-bold',
          'uppercase tracking-[0.15em]',
          'cursor-pointer select-none',
          'transition-all duration-200 ease-out',
          'rounded-none', // No border radius
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          
          // Size variants
          size === 'sm' && 'px-4 py-2 text-[10px] gap-1.5',
          size === 'md' && 'px-6 py-3 text-xs gap-2',
          size === 'lg' && 'px-8 py-4 text-sm gap-2.5',
          size === 'xl' && 'px-12 py-5 text-base gap-3',
          
          // PRIMARY: Neon yellow, black text
          variant === 'primary' && [
            'cyber-btn-primary',
            'bg-[var(--cyber-yellow)] text-[var(--cyber-black)]',
            'border-2 border-[var(--cyber-yellow)]',
            '[clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,12px_100%,0_calc(100%-12px))]',
            // Hover states
            'hover:bg-[var(--cyber-white)] hover:border-[var(--cyber-white)]',
            glow && 'hover:shadow-[0_0_20px_var(--cyber-yellow),0_0_40px_rgba(252,238,9,0.4)]',
            // Active state
            'active:brightness-90 active:scale-[0.98]',
          ],
          
          // SECONDARY: Transparent, neon cyan outline
          variant === 'secondary' && [
            'cyber-btn-secondary',
            'bg-transparent text-[var(--cyber-cyan)]',
            'border-2 border-[var(--cyber-cyan)]',
            '[clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,12px_100%,0_calc(100%-12px))]',
            // Hover states
            'hover:bg-[var(--cyber-cyan)]/10',
            'hover:text-[var(--cyber-white)]',
            glow && 'hover:shadow-[0_0_20px_var(--cyber-cyan),0_0_40px_rgba(0,234,255,0.3),inset_0_0_20px_rgba(0,234,255,0.1)]',
            'hover:[text-shadow:0_0_10px_var(--cyber-cyan)]',
            // Active state
            'active:bg-[var(--cyber-cyan)]/20 active:scale-[0.98]',
          ],
          
          // DANGER: Magenta/red outline
          variant === 'danger' && [
            'cyber-btn-danger',
            'bg-transparent text-[var(--cyber-magenta)]',
            'border-2 border-[var(--cyber-magenta)]',
            '[clip-path:polygon(12px_0,100%_0,100%_calc(100%-12px),calc(100%-12px)_100%,0_100%,0_12px)]',
            // Hover states
            'hover:bg-[var(--cyber-magenta)]/10',
            'hover:text-[var(--cyber-white)]',
            glow && 'hover:shadow-[0_0_20px_var(--cyber-magenta),0_0_40px_rgba(255,0,85,0.3),inset_0_0_20px_rgba(255,0,85,0.1)]',
            'hover:[text-shadow:0_0_10px_var(--cyber-magenta)]',
            // Active state
            'active:bg-[var(--cyber-magenta)]/20 active:scale-[0.98]',
          ],
          
          // GHOST: Minimal, subtle
          variant === 'ghost' && [
            'cyber-btn-ghost',
            'bg-transparent text-[var(--cyber-gray-200)]',
            'border-2 border-[var(--cyber-gray-600)]',
            // Hover states
            'hover:text-[var(--cyber-cyan)]',
            'hover:border-[var(--cyber-cyan)]/50',
            'hover:bg-[var(--cyber-cyan)]/5',
            glow && 'hover:shadow-[0_0_15px_rgba(0,234,255,0.2)]',
            // Active state
            'active:scale-[0.98]',
          ],
          
          // OUTLINE: Simple bordered variant
          variant === 'outline' && [
            'cyber-btn-outline',
            'bg-transparent text-[var(--cyber-white)]',
            'border-2 border-[var(--cyber-gray-400)]',
            '[clip-path:polygon(0_0,calc(100%-8px)_0,100%_8px,100%_100%,8px_100%,0_calc(100%-8px))]',
            // Hover states
            'hover:border-[var(--cyber-yellow)]',
            'hover:text-[var(--cyber-yellow)]',
            glow && 'hover:shadow-[0_0_15px_rgba(252,238,9,0.3)]',
            // Active state
            'active:scale-[0.98]',
          ],
          
          // Glitch effect class
          glitch && 'cyber-btn-glitch',
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {/* Button content */}
        <span className="relative z-10 flex items-center gap-2">
          {loading ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <span>PROCESSING...</span>
            </>
          ) : (
            <>
              {iconLeft}
              {children}
              {iconRight}
            </>
          )}
        </span>

        {/* Corner accent marks */}
        <span className="absolute top-0 left-0 w-2 h-px bg-current opacity-50" />
        <span className="absolute top-0 left-0 w-px h-2 bg-current opacity-50" />
        <span className="absolute bottom-0 right-0 w-2 h-px bg-current opacity-50" />
        <span className="absolute bottom-0 right-0 w-px h-2 bg-current opacity-50" />

        {/* Scanline overlay for active state */}
        <span className="cyber-btn-scanlines" />

        {/* Glitch layers */}
        {glitch && (
          <>
            <span className="cyber-btn-glitch-layer cyber-btn-glitch-r" aria-hidden="true" />
            <span className="cyber-btn-glitch-layer cyber-btn-glitch-b" aria-hidden="true" />
          </>
        )}
      </button>
    );
  }
);

CyberButton.displayName = 'CyberButton';

export { CyberButton };
