'use client';

import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';

interface CyberInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  variant?: 'default' | 'cyan' | 'yellow';
}

const CyberInput = forwardRef<HTMLInputElement, CyberInputProps>(
  ({ className, label, error, variant = 'default', ...props }, ref) => {
    const id = useId();

    const borderColors = {
      default: 'border-[var(--cyber-gray-400)] focus:border-[var(--cyber-cyan)]',
      cyan: 'border-[var(--cyber-cyan)]',
      yellow: 'border-[var(--cyber-yellow)]',
    };

    const focusGlows = {
      default: 'focus:shadow-[0_0_10px_rgba(0,234,255,0.2)]',
      cyan: 'focus:shadow-[0_0_10px_rgba(0,234,255,0.3)]',
      yellow: 'focus:shadow-[0_0_10px_rgba(252,238,9,0.3)]',
    };

    return (
      <div className={cn('w-full', className)}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs uppercase tracking-[0.15em] text-[var(--cyber-gray-200)] font-[family-name:var(--font-orbitron)] mb-2"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full px-4 py-3',
            'bg-[var(--cyber-black-elevated)]',
            'border',
            borderColors[variant],
            'text-[var(--cyber-white)]',
            'font-[family-name:var(--font-mono)] text-sm',
            'outline-none transition-all duration-150',
            focusGlows[variant],
            'placeholder:text-[var(--cyber-gray-300)]',
            error && 'border-[var(--cyber-magenta)] focus:border-[var(--cyber-magenta)] focus:shadow-[0_0_10px_rgba(255,0,85,0.3)]'
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-xs text-[var(--cyber-magenta)] font-[family-name:var(--font-mono)]">
            {error}
          </p>
        )}
      </div>
    );
  }
);

CyberInput.displayName = 'CyberInput';

export { CyberInput };
