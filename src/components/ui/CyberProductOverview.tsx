'use client';

import { cn } from '@/lib/utils';

interface CyberProductOverviewProps {
  className?: string;
  headline?: string;
  description?: string | React.ReactNode;
}

export function CyberProductOverview({
  className,
  headline = "WELCOME TO THE DARK FUTURE OF CITIES",
  description,
}: CyberProductOverviewProps) {
  const defaultDescription = (
    <>
      <p className="mb-6 text-[var(--cyber-black)]">
        <strong className="font-bold">Urban Heat Islands</strong> are metropolitan areas that experience significantly 
        higher temperatures than surrounding rural areas. As cities expand, concrete and asphalt 
        absorb solar radiation, air conditioning units pump heat into streets, and green spaces 
        disappear under development.
      </p>
      <p className="mb-6 text-[var(--cyber-black)]">
        The result? Temperature differentials of <strong className="font-bold">+5°C to +7°C</strong> that turn city 
        centers into death zones during heat waves. Vulnerable populations—the elderly, the poor, 
        those without AC—suffer most. Energy grids buckle. Healthcare systems overflow.
      </p>
      <p className="text-[var(--cyber-black)]">
        But it doesn&apos;t have to be this way. With the right data, the right simulations, and 
        the right interventions, we can <strong className="font-bold">cool our cities</strong>. Tree canopy expansion. 
        Cool roof adoption. Strategic green corridors. Every action has a measurable impact.
      </p>
    </>
  );

  return (
    <section 
      className={cn(
        'relative bg-[var(--cyber-yellow)] text-[var(--cyber-black)] overflow-hidden',
        className
      )}
    >
      {/* Scanline texture overlay */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.08]"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.4) 2px, rgba(0,0,0,0.4) 4px)',
        }}
      />

      {/* Corner decorations - Top Left */}
      <div className="absolute top-0 left-0">
        <div className="w-8 h-8 bg-[var(--cyber-black)]" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
        <div className="absolute top-0 left-8 w-24 h-1 bg-[var(--cyber-black)]" />
        <div className="absolute top-8 left-0 w-1 h-24 bg-[var(--cyber-black)]" />
      </div>

      {/* Corner decorations - Top Right */}
      <div className="absolute top-0 right-0">
        <div className="w-8 h-8 bg-[var(--cyber-black)]" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }} />
        <div className="absolute top-0 right-8 w-24 h-1 bg-[var(--cyber-black)]" />
        <div className="absolute top-8 right-0 w-1 h-24 bg-[var(--cyber-black)]" />
      </div>

      {/* Corner decorations - Bottom Left */}
      <div className="absolute bottom-0 left-0">
        <div className="w-8 h-8 bg-[var(--cyber-black)]" style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }} />
        <div className="absolute bottom-0 left-8 w-24 h-1 bg-[var(--cyber-black)]" />
        <div className="absolute bottom-8 left-0 w-1 h-24 bg-[var(--cyber-black)]" />
      </div>

      {/* Corner decorations - Bottom Right */}
      <div className="absolute bottom-0 right-0">
        <div className="w-8 h-8 bg-[var(--cyber-black)]" style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }} />
        <div className="absolute bottom-0 right-8 w-24 h-1 bg-[var(--cyber-black)]" />
        <div className="absolute bottom-8 right-0 w-1 h-24 bg-[var(--cyber-black)]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-8 md:px-16 py-20 md:py-32">
        {/* Section marker */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-1 bg-[var(--cyber-black)]" />
          <span className="text-xs uppercase tracking-[0.3em] font-[family-name:var(--font-mono)] text-[var(--cyber-black)] opacity-70">
            // PRODUCT OVERVIEW
          </span>
        </div>

        {/* Headline */}
        <h2 className="font-[family-name:var(--font-orbitron)] text-3xl md:text-5xl lg:text-6xl font-black uppercase leading-[0.95] tracking-tight mb-12">
          {headline}
        </h2>

        {/* Decorative separator */}
        <div className="flex items-center gap-4 mb-10">
          <div className="w-32 h-[3px] bg-[var(--cyber-black)]" />
          <div className="w-3 h-3 bg-[var(--cyber-black)] rotate-45" />
          <div className="flex-1 h-px bg-[var(--cyber-black)] opacity-30" />
        </div>

        {/* Description */}
        <div className="font-[family-name:var(--font-rajdhani)] text-lg md:text-xl leading-relaxed max-w-3xl">
          {description || defaultDescription}
        </div>

        {/* Bottom accent */}
        <div className="flex items-center gap-4 mt-12">
          <div className="flex-1 h-px bg-[var(--cyber-black)] opacity-30" />
          <div className="w-2 h-2 bg-[var(--cyber-black)] rotate-45" />
          <div className="w-2 h-2 bg-[var(--cyber-black)] rotate-45" />
          <div className="w-2 h-2 bg-[var(--cyber-black)] rotate-45" />
        </div>
      </div>

      {/* Side accent lines */}
      <div className="absolute top-1/4 left-0 w-2 h-32 bg-[var(--cyber-black)]" />
      <div className="absolute bottom-1/4 right-0 w-2 h-32 bg-[var(--cyber-black)]" />
    </section>
  );
}

export default CyberProductOverview;
