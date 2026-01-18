'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { CyberButton } from './CyberButton';

interface CyberHeroProps {
  className?: string;
}

export function CyberHero({ className }: CyberHeroProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);

  useEffect(() => {
    // Trigger load animation
    const loadTimer = setTimeout(() => setIsLoaded(true), 100);
    
    // Periodic glitch effect
    const glitchInterval = setInterval(() => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 200);
    }, 5000);

    return () => {
      clearTimeout(loadTimer);
      clearInterval(glitchInterval);
    };
  }, []);

  return (
    <section
      className={cn(
        'relative min-h-screen w-full overflow-hidden',
        'flex flex-col justify-center',
        'bg-[var(--cyber-black)]',
        className
      )}
    >
      {/* Animated Dot Grid Background */}
      <div className="absolute inset-0 cyber-dot-grid opacity-40" />

      {/* Diagonal Lines Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `repeating-linear-gradient(
            -45deg,
            var(--cyber-cyan) 0px,
            var(--cyber-cyan) 1px,
            transparent 1px,
            transparent 40px
          )`,
        }}
      />

      {/* Top Gradient Fade */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[var(--cyber-black)] to-transparent z-10" />

      {/* Bottom Gradient Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[var(--cyber-black)] to-transparent z-10" />

      {/* Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none cyber-scanline-overlay opacity-30" />

      {/* Corner Accents - Responsive */}
      <div className="absolute top-16 lg:top-8 left-4 lg:left-8 w-12 lg:w-24 h-12 lg:h-24 border-l-2 border-t-2 border-[var(--cyber-cyan)] opacity-40 lg:opacity-60" />
      <div className="absolute top-16 lg:top-8 right-4 lg:right-8 w-12 lg:w-24 h-12 lg:h-24 border-r-2 border-t-2 border-[var(--cyber-yellow)] opacity-40 lg:opacity-60" />
      <div className="absolute bottom-8 left-4 lg:left-8 w-12 lg:w-24 h-12 lg:h-24 border-l-2 border-b-2 border-[var(--cyber-yellow)] opacity-40 lg:opacity-60" />
      <div className="absolute bottom-8 right-4 lg:right-8 w-12 lg:w-24 h-12 lg:h-24 border-r-2 border-b-2 border-[var(--cyber-cyan)] opacity-40 lg:opacity-60" />

      {/* Main Content */}
      <div className="relative z-20 px-4 sm:px-6 md:px-12 lg:px-24 max-w-7xl mx-auto w-full pt-16 lg:pt-0">
        
        {/* Status Line */}
        <div 
          className={cn(
            'flex items-center gap-4 mb-8 transition-all duration-700',
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[var(--cyber-magenta)] animate-pulse" />
            <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--cyber-magenta)] font-[family-name:var(--font-mono)]">
              ALERT LEVEL: CRITICAL
            </span>
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-[var(--cyber-magenta)] via-transparent to-transparent" />
        </div>

        {/* Pre-headline */}
        <div 
          className={cn(
            'mb-4 transition-all duration-700 delay-100',
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}
        >
          <span className="text-[var(--cyber-cyan)] text-sm md:text-base uppercase tracking-[0.4em] font-[family-name:var(--font-orbitron)]">
            // URBAN CLIMATE CRISIS 2077
          </span>
        </div>

        {/* Main Headline */}
        <h1 
          className={cn(
            'relative mb-6 transition-all duration-700 delay-200',
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8',
            glitchActive && 'cyber-glitch-text'
          )}
        >
          <span className="block font-[family-name:var(--font-orbitron)] text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-[10rem] font-black uppercase leading-[0.85] tracking-tighter">
            <span 
              className="relative inline-block text-[var(--cyber-yellow)]"
              style={{
                textShadow: '0 0 30px rgba(252,238,9,0.6), 0 0 60px rgba(252,238,9,0.4), 0 0 90px rgba(252,238,9,0.2)',
              }}
            >
              COOL
            </span>
            <span className="text-[var(--cyber-white)]"> THE</span>
          </span>
          <span className="block font-[family-name:var(--font-orbitron)] text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-[10rem] font-black uppercase leading-[0.85] tracking-tighter text-[var(--cyber-white)]">
            CITY
            {/* Underline accent */}
            <span 
              className="absolute -bottom-2 left-0 h-1.5 bg-[var(--cyber-yellow)]"
              style={{ 
                width: '40%',
                boxShadow: '0 0 15px rgba(252,238,9,0.6)',
              }}
            />
          </span>
        </h1>

        {/* Sharp Separator */}
        <div 
          className={cn(
            'flex items-center gap-4 mb-8 transition-all duration-700 delay-300',
            isLoaded ? 'opacity-100' : 'opacity-0'
          )}
        >
          <div className="w-16 md:w-32 h-[3px] bg-[var(--cyber-yellow)]" />
          <div className="w-2 h-2 bg-[var(--cyber-yellow)] rotate-45" />
          <div className="flex-1 h-px bg-[var(--cyber-gray-400)]" />
        </div>

        {/* Subheadline */}
        <p 
          className={cn(
            'text-xl md:text-2xl lg:text-3xl text-[var(--cyber-gray-100)] max-w-3xl mb-4 leading-relaxed transition-all duration-700 delay-400',
            'font-[family-name:var(--font-rajdhani)]',
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}
        >
          Urban heat islands are <span className="text-[var(--cyber-magenta)] font-semibold">killing our cities</span>. 
          Temperature spikes of{' '}
          <span className="text-[var(--cyber-cyan)] font-bold">+7°C</span>{' '}
          turn concrete jungles into death zones.
        </p>

        <p 
          className={cn(
            'text-lg md:text-xl text-[var(--cyber-gray-200)] max-w-2xl mb-12 transition-all duration-700 delay-500',
            'font-[family-name:var(--font-rajdhani)]',
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}
        >
          Visualize. Simulate. Deploy countermeasures.{' '}
          <span className="text-[var(--cyber-yellow)] font-semibold">Take back control.</span>
        </p>

        {/* CTA Section */}
        <div 
          className={cn(
            'flex flex-wrap items-center gap-4 sm:gap-6 mb-16 transition-all duration-700 delay-600',
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}
        >
          <Link href="/dashboard">
            <CyberButton variant="primary" size="lg" className="text-sm sm:text-lg px-6 sm:px-10 py-4 sm:py-5">
              ENTER DASHBOARD
            </CyberButton>
          </Link>
          <Link href="/demo">
            <CyberButton variant="ghost" size="lg" className="text-sm sm:text-lg px-6 sm:px-8">
              WATCH DEMO
            </CyberButton>
          </Link>
        </div>

        {/* Stats Row */}
        <div 
          className={cn(
            'grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-[var(--cyber-gray-500)] transition-all duration-700 delay-700',
            isLoaded ? 'opacity-100' : 'opacity-0'
          )}
        >
          <StatItem value="156K" label="Citizens at risk" />
          <StatItem value="44°C" label="Peak temperature" highlight />
          <StatItem value="12.4" label="km² affected" unit="km²" />
          <StatItem value="-4.2" label="Potential cooling" unit="°C" positive />
        </div>
      </div>

      {/* Bottom Tech Details - Hidden on mobile */}
      <div className="absolute bottom-6 left-4 right-4 lg:left-6 lg:right-6 z-20 hidden sm:flex justify-between items-end">
        <div className="text-[8px] lg:text-[9px] uppercase tracking-[0.2em] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)]">
          <div>SYS.VERSION: 2.7.7</div>
          <div>LOC: BHUBANESWAR_IND</div>
        </div>
        <div className="text-[8px] lg:text-[9px] uppercase tracking-[0.2em] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)] text-right">
          <div>20.2961°N, 85.8245°E</div>
          <div>DATA: REAL-TIME</div>
        </div>
      </div>

      {/* Scroll Indicator - Hidden on mobile */}
      <div 
        className={cn(
          'absolute bottom-24 left-1/2 -translate-x-1/2 z-20 hidden sm:flex flex-col items-center gap-2 transition-all duration-700 delay-1000',
          isLoaded ? 'opacity-100' : 'opacity-0'
        )}
      >
        <span className="text-[9px] uppercase tracking-[0.3em] text-[var(--cyber-gray-300)] font-[family-name:var(--font-mono)]">
          SCROLL
        </span>
        <div className="w-px h-8 bg-gradient-to-b from-[var(--cyber-cyan)] to-transparent animate-pulse" />
      </div>
    </section>
  );
}

// Stats Item Component
function StatItem({ 
  value, 
  label, 
  unit, 
  highlight = false,
  positive = false 
}: { 
  value: string; 
  label: string; 
  unit?: string;
  highlight?: boolean;
  positive?: boolean;
}) {
  return (
    <div className="group">
      <div className="flex items-baseline gap-1">
        <span 
          className={cn(
            'font-[family-name:var(--font-jetbrains)] text-2xl md:text-3xl font-bold',
            highlight && 'text-[var(--cyber-magenta)]',
            positive && 'text-[var(--cyber-green)]',
            !highlight && !positive && 'text-[var(--cyber-cyan)]'
          )}
          style={{
            textShadow: highlight 
              ? '0 0 15px rgba(255,0,85,0.5)' 
              : positive 
                ? '0 0 15px rgba(0,255,157,0.5)'
                : '0 0 15px rgba(0,234,255,0.5)',
          }}
        >
          {value}
        </span>
        {unit && (
          <span className="text-xs text-[var(--cyber-gray-300)] font-[family-name:var(--font-mono)]">
            {unit}
          </span>
        )}
      </div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-[var(--cyber-gray-400)] font-[family-name:var(--font-orbitron)] mt-1">
        {label}
      </div>
    </div>
  );
}

export default CyberHero;
