'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface NavLink {
  label: string;
  href: string;
}

const navLinks: NavLink[] = [
  { label: 'HOME', href: '/landing' },
  { label: 'HOW IT WORKS', href: '/how-it-works' },
  { label: 'IMPACT', href: '/impact' },
  { label: 'DEMO', href: '/demo' },
  { label: 'DASHBOARD', href: '/dashboard' },
];

export function CyberMobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Fixed Header Bar - Mobile Only */}
      <header className="cyber-mobile-header fixed top-0 left-0 right-0 z-[1000] lg:hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-[rgba(5,5,5,0.95)] backdrop-blur-xl border-b border-[var(--cyber-gray-600)]">
          {/* Logo */}
          <Link href="/landing" className="flex items-center gap-2">
            <div className="w-1 h-5 bg-[var(--cyber-yellow)]" />
            <span className="font-[family-name:var(--font-orbitron)] text-sm font-bold text-[var(--cyber-white)] tracking-wider">
              UHIMP
            </span>
          </Link>

          {/* Hamburger Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              'relative z-[1002] p-2',
              'flex flex-col justify-center items-center gap-1.5',
              'w-10 h-10',
              'border border-[var(--cyber-gray-500)]',
              'transition-all duration-200',
              isOpen && 'border-[var(--cyber-cyan)]'
            )}
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
          >
            <span
              className={cn(
                'block w-5 h-0.5 bg-[var(--cyber-cyan)] transition-all duration-300 origin-center',
                isOpen && 'rotate-45 translate-y-[4px]'
              )}
            />
            <span
              className={cn(
                'block w-5 h-0.5 bg-[var(--cyber-cyan)] transition-all duration-300',
                isOpen && 'opacity-0 scale-x-0'
              )}
            />
            <span
              className={cn(
                'block w-5 h-0.5 bg-[var(--cyber-cyan)] transition-all duration-300 origin-center',
                isOpen && '-rotate-45 -translate-y-[4px]'
              )}
            />
          </button>
        </div>
      </header>

      {/* Full Screen Mobile Menu */}
      <div
        className={cn(
          'cyber-mobile-menu',
          'fixed inset-0 z-[999] lg:hidden',
          'transition-all duration-500',
          isOpen ? 'visible' : 'invisible pointer-events-none'
        )}
      >
        {/* Animated Background */}
        <div
          className={cn(
            'absolute inset-0 bg-[var(--cyber-black)]',
            'transition-transform duration-500 ease-out',
            isOpen ? 'translate-y-0' : '-translate-y-full'
          )}
        >
          {/* Grid Pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `
                linear-gradient(var(--cyber-cyan) 1px, transparent 1px),
                linear-gradient(90deg, var(--cyber-cyan) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          />

          {/* Scanlines */}
          <div className="absolute inset-0 cyber-scanline-overlay opacity-20" />

          {/* Diagonal Accents */}
          <div
            className={cn(
              'absolute top-0 right-0 w-1/2 h-full opacity-5',
              'bg-gradient-to-bl from-[var(--cyber-cyan)] to-transparent'
            )}
          />
        </div>

        {/* Menu Content */}
        <div
          className={cn(
            'relative h-full flex flex-col justify-center px-8',
            'transition-all duration-500 delay-100',
            isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          )}
        >
          {/* System Status */}
          <div className="absolute top-20 left-8 right-8">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[var(--cyber-gray-400)] font-mono">
              <span className="w-2 h-2 bg-[var(--cyber-green)] animate-pulse" />
              <span>NAVIGATION SYSTEM ONLINE</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            {navLinks.map((link, index) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'group flex items-center gap-4 py-4 transition-all duration-300',
                    'border-l-2',
                    isActive
                      ? 'border-[var(--cyber-yellow)] pl-4'
                      : 'border-transparent pl-4 hover:border-[var(--cyber-cyan)] hover:pl-6'
                  )}
                  style={{
                    transitionDelay: isOpen ? `${index * 50}ms` : '0ms',
                  }}
                >
                  {/* Index Number */}
                  <span className="text-xs font-mono text-[var(--cyber-gray-500)] w-6">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {/* Label */}
                  <span
                    className={cn(
                      'font-[family-name:var(--font-orbitron)] text-2xl sm:text-3xl font-bold tracking-wide',
                      'transition-colors duration-300',
                      isActive
                        ? 'text-[var(--cyber-yellow)]'
                        : 'text-[var(--cyber-white)] group-hover:text-[var(--cyber-cyan)]'
                    )}
                  >
                    {link.label}
                  </span>

                  {/* Arrow on Hover */}
                  <span
                    className={cn(
                      'ml-auto text-[var(--cyber-cyan)] transition-all duration-300',
                      'opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0'
                    )}
                  >
                    →
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom CTA */}
          <div className="absolute bottom-12 left-8 right-8">
            <Link
              href="/demo"
              className={cn(
                'block w-full py-4 text-center',
                'bg-[var(--cyber-yellow)] text-[var(--cyber-black)]',
                'font-[family-name:var(--font-orbitron)] font-bold text-sm tracking-wider uppercase',
                'transition-all duration-300 hover:bg-[var(--cyber-white)]',
                '[clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,12px_100%,0_calc(100%-12px))]'
              )}
            >
              LAUNCH DASHBOARD
            </Link>

            {/* Version */}
            <p className="mt-4 text-center text-[10px] text-[var(--cyber-gray-600)] font-mono tracking-wider">
              v2.4.1 // NIGHT CITY OS
            </p>
          </div>
        </div>

        {/* Decorative Corners */}
        <div className="absolute top-16 left-4 w-8 h-8 border-l-2 border-t-2 border-[var(--cyber-cyan)] opacity-50" />
        <div className="absolute top-16 right-4 w-8 h-8 border-r-2 border-t-2 border-[var(--cyber-yellow)] opacity-50" />
        <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-[var(--cyber-yellow)] opacity-50" />
        <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-[var(--cyber-cyan)] opacity-50" />
      </div>
    </>
  );
}
