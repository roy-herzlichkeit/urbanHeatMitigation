'use client';

import Link from 'next/link';

interface CyberFooterProps {
  className?: string;
}

export function CyberFooter({ className = '' }: CyberFooterProps) {
  const currentYear = new Date().getFullYear();

  const navLinks = [
    { href: '/landing', label: 'HOME' },
    { href: '/how-it-works', label: 'HOW IT WORKS' },
    { href: '/impact', label: 'IMPACT' },
    { href: '/demo', label: 'DEMO' },
  ];

  return (
    <footer className={`relative bg-[var(--cyber-black)] ${className}`}>
      {/* Neon divider line */}
      <div className="relative h-px">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--cyber-cyan)] to-transparent" />
        <div 
          className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--cyber-cyan)] to-transparent blur-sm"
          style={{ opacity: 0.5 }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Main footer content */}
        <div className="py-8 md:py-12 flex flex-col gap-8 md:gap-10">
          {/* Top Row: Brand + Nav */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 md:gap-10">
            {/* Brand & Tagline */}
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-1 h-5 md:h-6 bg-[var(--cyber-yellow)]" />
                <span className="font-[family-name:var(--font-orbitron)] text-base md:text-lg font-bold text-[var(--cyber-white)] tracking-wider">
                  UHIMP
                </span>
              </div>
              <p className="font-[family-name:var(--font-rajdhani)] text-xs md:text-sm text-[var(--cyber-gray-400)] uppercase tracking-wide max-w-xs">
                Urban Heat Island Mitigation Planner
              </p>
              <p className="font-[family-name:var(--font-mono)] text-[10px] md:text-xs text-[var(--cyber-cyan)] uppercase tracking-wider">
                // COOL THE CITY. SAVE LIVES.
              </p>
            </div>

            {/* Navigation Links - Grid on mobile */}
            <nav className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-6 md:gap-x-8 gap-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-[family-name:var(--font-rajdhani)] text-sm text-[var(--cyber-gray-400)] uppercase tracking-wider hover:text-[var(--cyber-cyan)] transition-colors duration-200 relative group"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-[var(--cyber-cyan)] group-hover:w-full transition-all duration-300" />
                </Link>
              ))}
            </nav>
          </div>

          {/* CTA - Full width on mobile */}
          <div className="flex justify-center md:justify-end">
            <Link
              href="/demo"
              className="inline-flex items-center justify-center gap-3 px-6 py-3 w-full sm:w-auto bg-[var(--cyber-yellow)] text-[var(--cyber-black)] font-[family-name:var(--font-orbitron)] font-bold text-xs uppercase tracking-wider hover:bg-[var(--cyber-white)] transition-colors duration-200"
              style={{
                clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))',
              }}
            >
              <span>LAUNCH DEMO</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="square" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-[var(--cyber-gray-800)]" />
          <div className="w-1 h-1 bg-[var(--cyber-gray-600)] rotate-45" />
          <div className="flex-1 h-px bg-[var(--cyber-gray-800)]" />
        </div>

        {/* Bottom bar */}
        <div className="py-4 md:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
          {/* Disclaimer - Simplified on mobile */}
          <div className="font-[family-name:var(--font-mono)] text-[9px] md:text-[10px] text-[var(--cyber-gray-600)] uppercase tracking-wider text-center md:text-left">
            <span className="text-[var(--cyber-gray-500)]">&gt;</span> SIMULATION DATA ONLY
            <span className="hidden md:inline">. NOT LIABLE FOR DEPLOYMENT OUTCOMES.</span>
          </div>

          {/* Copyright & Version */}
          <div className="flex items-center justify-center md:justify-end gap-4 md:gap-6">
            <span className="font-[family-name:var(--font-mono)] text-[9px] md:text-[10px] text-[var(--cyber-gray-600)] uppercase tracking-wider">
              v2.4.1
            </span>
            <div className="w-px h-3 bg-[var(--cyber-gray-700)]" />
            <span className="font-[family-name:var(--font-mono)] text-[9px] md:text-[10px] text-[var(--cyber-gray-600)] uppercase tracking-wider">
              © {currentYear} UHIMP
            </span>
          </div>
        </div>
      </div>

      {/* Bottom accent line */}
      <div className="h-1 bg-gradient-to-r from-[var(--cyber-cyan)] via-[var(--cyber-yellow)] to-[var(--cyber-magenta)]" />
    </footer>
  );
}

export default CyberFooter;
