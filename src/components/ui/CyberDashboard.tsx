'use client';

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CyberDashboardProps {
  children: ReactNode;
  className?: string;
}

export function CyberDashboard({ children, className }: CyberDashboardProps) {
  return (
    <div
      className={cn(
        'cyber-dashboard',
        'relative min-h-screen w-full',
        'bg-[var(--cyber-black)]',
        'overflow-hidden',
        className
      )}
    >
      {/* Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,234,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,234,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Radial Gradient Overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(5,5,5,0.8) 100%)',
        }}
      />

      {children}
    </div>
  );
}

// Status Bar Component
interface StatusItem {
  label: string;
  value: string;
  status?: 'normal' | 'warning' | 'critical' | 'success';
}

interface CyberStatusBarProps {
  items: StatusItem[];
  className?: string;
}

export function CyberStatusBar({ items, className }: CyberStatusBarProps) {
  const statusColors = {
    normal: 'var(--cyber-cyan)',
    warning: 'var(--cyber-yellow)',
    critical: 'var(--cyber-magenta)',
    success: 'var(--cyber-green)',
  };

  return (
    <div
      className={cn(
        'cyber-status-bar',
        'fixed top-14 lg:top-0 left-0 right-0 z-50',
        'h-8 lg:h-10 px-3 lg:px-4',
        'flex items-center justify-between',
        'bg-[rgba(5,5,5,0.95)] backdrop-blur-md',
        'border-b border-[var(--cyber-gray-400)]',
        className
      )}
    >
      {/* Left - Logo/Title */}
      <div className="flex items-center gap-2 lg:gap-3">
        <div className="w-1 lg:w-1.5 h-4 lg:h-5 bg-[var(--cyber-yellow)]" />
        <span className="text-[8px] lg:text-[10px] uppercase tracking-[0.15em] lg:tracking-[0.2em] text-[var(--cyber-gray-100)] font-[family-name:var(--font-orbitron)]">
          Urban Heat Control
        </span>
      </div>

      {/* Center - Status Items - Hidden on small mobile */}
      <div className="hidden sm:flex items-center gap-3 lg:gap-6">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-1 lg:gap-2">
            <span
              className="w-1 lg:w-1.5 h-1 lg:h-1.5 animate-pulse"
              style={{ background: statusColors[item.status || 'normal'] }}
            />
            <span className="text-[8px] lg:text-[10px] uppercase tracking-wider text-[var(--cyber-gray-300)] font-[family-name:var(--font-mono)]">
              {item.label}:
            </span>
            <span
              className="text-[8px] lg:text-[10px] font-bold font-[family-name:var(--font-mono)]"
              style={{ color: statusColors[item.status || 'normal'] }}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Right - Time */}
      <div className="text-[10px] text-[var(--cyber-gray-300)] font-[family-name:var(--font-mono)]">
        <CyberClock />
      </div>
    </div>
  );
}

// Clock Component
function CyberClock() {
  return (
    <span suppressHydrationWarning>
      {new Date().toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })}
    </span>
  );
}

// Control Panel Component
interface CyberControlPanelProps {
  children: ReactNode;
  title?: string;
  className?: string;
  position?: 'left' | 'right';
}

export function CyberControlPanel({
  children,
  title,
  className,
  position = 'left',
}: CyberControlPanelProps) {
  return (
    <aside
      className={cn(
        'cyber-control-panel',
        // Mobile: relative, full-width, stacked
        'relative w-full',
        // Desktop: fixed sidebar
        'lg:fixed lg:top-14 lg:bottom-20 lg:w-80',
        'flex flex-col',
        'bg-[rgba(5,5,5,0.85)] backdrop-blur-xl',
        'border border-[var(--cyber-cyan)]',
        'shadow-[0_0_30px_rgba(0,234,255,0.15),inset_0_0_60px_rgba(0,234,255,0.03)]',
        '[clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,12px_100%,0_calc(100%-12px))]',
        'lg:[clip-path:polygon(0_0,calc(100%-16px)_0,100%_16px,100%_100%,16px_100%,0_calc(100%-16px))]',
        position === 'left' ? 'lg:left-4' : 'lg:right-4',
        className
      )}
    >
      {/* Header */}
      {title && (
        <div className="px-4 lg:px-5 py-3 lg:py-4 border-b border-[var(--cyber-gray-400)]">
          <div className="flex items-center gap-3">
            <div className="w-1 h-5 lg:h-6 bg-[var(--cyber-cyan)]" />
            <h2 className="text-[10px] lg:text-xs uppercase tracking-[0.2em] text-[var(--cyber-cyan)] font-[family-name:var(--font-orbitron)]">
              {title}
            </h2>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 lg:overflow-y-auto p-4 lg:p-5 space-y-4 custom-scrollbar">
        {children}
      </div>

      {/* Corner Decorations - Hidden on mobile */}
      <div className="hidden lg:block absolute top-0 left-0 w-3 h-3 border-l-2 border-t-2 border-[var(--cyber-cyan)]" />
      <div className="hidden lg:block absolute top-0 right-4 w-3 h-3 border-r-2 border-t-2 border-[var(--cyber-cyan)]" />
      <div className="hidden lg:block absolute bottom-4 left-0 w-3 h-3 border-l-2 border-b-2 border-[var(--cyber-cyan)]" />
      <div className="hidden lg:block absolute bottom-0 right-0 w-3 h-3 border-r-2 border-b-2 border-[var(--cyber-cyan)]" />
    </aside>
  );
}

// Bottom CTA Bar
interface CyberBottomBarProps {
  children: ReactNode;
  className?: string;
}

export function CyberBottomBar({ children, className }: CyberBottomBarProps) {
  return (
    <div
      className={cn(
        'cyber-bottom-bar',
        'fixed bottom-0 left-0 right-0 z-50',
        'min-h-14 lg:h-16 px-4 lg:px-6 py-2 lg:py-0',
        'flex flex-col lg:flex-row items-center justify-between gap-2 lg:gap-0',
        'bg-[rgba(5,5,5,0.95)] backdrop-blur-md',
        'border-t border-[var(--cyber-gray-400)]',
        className
      )}
    >
      {children}
    </div>
  );
}

// Map Container (for the main canvas area)
interface CyberMapContainerProps {
  children: ReactNode;
  className?: string;
}

export function CyberMapContainer({ children, className }: CyberMapContainerProps) {
  return (
    <div
      className={cn(
        'cyber-map-container',
        'fixed inset-0',
        'pt-10 pb-16', // Account for status bar and bottom bar
        className
      )}
    >
      {children}
    </div>
  );
}
