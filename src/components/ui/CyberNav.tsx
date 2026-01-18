'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

interface CyberNavProps {
  items: NavItem[];
  className?: string;
}

export function CyberNav({ items, className }: CyberNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const pathname = usePathname();

  return (
    <>
      {/* Hamburger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'cyber-hamburger',
          'relative z-[1001] p-3',
          'flex flex-col justify-center items-center gap-1.5',
          'w-12 h-12',
          'bg-transparent border border-[var(--cyber-gray-400)]',
          'hover:border-[var(--cyber-cyan)] hover:shadow-[0_0_15px_rgba(0,234,255,0.3)]',
          'transition-all duration-200',
          isOpen && 'border-[var(--cyber-cyan)]',
          className
        )}
        aria-label="Toggle navigation"
      >
        <span
          className={cn(
            'block w-6 h-0.5 bg-[var(--cyber-cyan)] transition-all duration-300',
            isOpen && 'rotate-45 translate-y-2'
          )}
        />
        <span
          className={cn(
            'block w-6 h-0.5 bg-[var(--cyber-cyan)] transition-all duration-300',
            isOpen && 'opacity-0 scale-0'
          )}
        />
        <span
          className={cn(
            'block w-6 h-0.5 bg-[var(--cyber-cyan)] transition-all duration-300',
            isOpen && '-rotate-45 -translate-y-2'
          )}
        />
      </button>

      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-black/60 backdrop-blur-sm z-[999]',
          'transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setIsOpen(false)}
      />

      {/* Navigation Panel */}
      <nav
        className={cn(
          'cyber-nav-panel',
          'fixed top-0 left-0 h-full w-72 z-[1000]',
          'bg-[rgba(5,5,5,0.95)] backdrop-blur-xl',
          'border-r border-[var(--cyber-cyan)]',
          'shadow-[0_0_30px_rgba(0,234,255,0.2)]',
          'transform transition-transform duration-300 ease-out',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          // Grid texture
          '[background-image:radial-gradient(circle,var(--cyber-gray-400)_1px,transparent_1px)]',
          '[background-size:20px_20px]'
        )}
      >
        {/* Header */}
        <div className="p-6 border-b-2 border-[var(--cyber-yellow)]">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-[var(--cyber-yellow)]" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--cyber-gray-300)] font-[family-name:var(--font-orbitron)]">
                System
              </p>
              <p className="text-sm uppercase tracking-[0.15em] text-[var(--cyber-yellow)] font-[family-name:var(--font-orbitron)]">
                Navigation
              </p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="py-4">
          {items.map((item, index) => {
            const isActive = pathname === item.href;
            return (
            <div key={`${item.label}-${index}`}>
              <Link
                href={item.href}
                onClick={() => setIsOpen(false)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={cn(
                  'cyber-nav-item',
                  'group relative flex items-center gap-4',
                  'px-6 py-4',
                  'text-sm uppercase tracking-[0.15em]',
                  'font-[family-name:var(--font-orbitron)]',
                  'transition-all duration-200',
                  isActive
                    ? 'text-[var(--cyber-yellow)] bg-[rgba(252,238,9,0.1)]'
                    : 'text-[var(--cyber-gray-100)] hover:text-[var(--cyber-cyan)] hover:bg-[rgba(0,234,255,0.05)]'
                )}
              >
                {/* Active/Hover Indicator */}
                <span
                  className={cn(
                    'absolute left-0 top-1/2 -translate-y-1/2',
                    'w-1 h-0 bg-[var(--cyber-cyan)]',
                    'transition-all duration-200',
                    (isActive || hoveredIndex === index) && 'h-8',
                    isActive && 'bg-[var(--cyber-yellow)]'
                  )}
                />

                {/* Index Number */}
                <span className="text-[10px] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)] w-6">
                  {String(index + 1).padStart(2, '0')}
                </span>

                {/* Icon */}
                {item.icon && (
                  <span className="w-5 h-5 flex items-center justify-center">
                    {item.icon}
                  </span>
                )}

                {/* Label */}
                <span className="flex-1">{item.label}</span>

                {/* Arrow */}
                <span
                  className={cn(
                    'text-[var(--cyber-gray-400)] transition-all duration-200',
                    'opacity-0 -translate-x-2',
                    'group-hover:opacity-100 group-hover:translate-x-0'
                  )}
                >
                  →
                </span>
              </Link>

              {/* Separator */}
              {index < items.length - 1 && (
                <div className="mx-6 h-px bg-[var(--cyber-gray-600)]" />
              )}
            </div>
          );})}
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t-2 border-[var(--cyber-yellow)]">
          <div className="flex items-center gap-2 text-[10px] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)]">
            <span className="w-2 h-2 bg-[var(--cyber-green)] animate-pulse" />
            <span>SYSTEM ONLINE</span>
          </div>
          <p className="text-[10px] text-[var(--cyber-gray-500)] mt-2 font-[family-name:var(--font-mono)]">
            v2.0.77 // NIGHT CITY OS
          </p>
        </div>
      </nav>
    </>
  );
}
