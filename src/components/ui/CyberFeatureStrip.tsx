'use client';

import { cn } from '@/lib/utils';

interface FeatureItem {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

interface CyberFeatureStripProps {
  className?: string;
  features?: FeatureItem[];
}

const defaultFeatures: FeatureItem[] = [
  {
    title: 'HEAT HOTSPOT DETECTION',
    description: 'Satellite thermal imaging identifies crisis zones before they peak.',
  },
  {
    title: 'MITIGATION SIMULATION',
    description: 'Test cooling strategies. See results before deployment.',
  },
  {
    title: 'REAL-TIME VISUALIZATION',
    description: 'Live temperature data mapped to every city block.',
  },
];

export function CyberFeatureStrip({ 
  className,
  features = defaultFeatures,
}: CyberFeatureStripProps) {
  return (
    <section className={cn('relative bg-[var(--cyber-black)] py-0 overflow-hidden', className)}>
      {/* Top border accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-[var(--cyber-gray-500)]" />
      <div className="absolute top-0 left-0 w-32 h-px bg-[var(--cyber-yellow)]" />
      
      {/* Bottom border accent */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-[var(--cyber-gray-500)]" />
      <div className="absolute bottom-0 right-0 w-32 h-px bg-[var(--cyber-yellow)]" />

      {/* Feature Grid */}
      <div className="relative flex flex-col lg:flex-row">
        {features.map((feature, index) => (
          <div key={feature.title} className="relative flex-1 group">
            {/* Yellow accent block */}
            <div 
              className={cn(
                "absolute top-0 left-0 w-2 h-full bg-[var(--cyber-yellow)] transition-all duration-300",
                "group-hover:w-3 group-hover:shadow-[0_0_20px_rgba(252,238,9,0.5)]"
              )}
            />

            {/* Content */}
            <div className="relative pl-8 pr-6 py-8 lg:py-12">
              {/* Number indicator */}
              <span className="absolute top-4 right-4 text-[var(--cyber-gray-500)] font-[family-name:var(--font-mono)] text-xs">
                0{index + 1}
              </span>

              {/* Title */}
              <h3 className="font-[family-name:var(--font-orbitron)] text-lg md:text-xl font-bold text-[var(--cyber-white)] uppercase tracking-tight mb-3 leading-tight">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="font-[family-name:var(--font-rajdhani)] text-sm md:text-base text-[var(--cyber-gray-200)] leading-relaxed">
                {feature.description}
              </p>

              {/* Hover indicator */}
              <div className="mt-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-4 h-px bg-[var(--cyber-yellow)]" />
                <span className="text-[9px] uppercase tracking-[0.2em] text-[var(--cyber-yellow)] font-[family-name:var(--font-mono)]">
                  Learn more
                </span>
              </div>
            </div>

            {/* Angular separator between items */}
            {index < features.length - 1 && (
              <div className="hidden lg:block absolute top-0 right-0 h-full w-px">
                {/* Vertical line */}
                <div className="absolute inset-0 bg-[var(--cyber-gray-500)]" />
                
                {/* Angular break */}
                <svg 
                  className="absolute top-1/2 -translate-y-1/2 -right-3 w-6 h-12"
                  viewBox="0 0 24 48"
                  fill="none"
                >
                  <path
                    d="M0 0 L0 18 L12 24 L0 30 L0 48"
                    stroke="var(--cyber-gray-500)"
                    strokeWidth="1"
                    fill="none"
                  />
                  <circle cx="12" cy="24" r="2" fill="var(--cyber-yellow)" />
                </svg>
              </div>
            )}

            {/* Mobile separator */}
            {index < features.length - 1 && (
              <div className="lg:hidden relative h-px mx-8">
                <div className="absolute inset-0 bg-[var(--cyber-gray-500)]" />
                <div className="absolute left-0 top-0 w-8 h-full bg-[var(--cyber-yellow)]" />
                <div className="absolute left-8 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[var(--cyber-yellow)]" />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

// Alternative compact strip version
export function CyberFeatureStripCompact({ 
  className,
  features = defaultFeatures,
}: CyberFeatureStripProps) {
  return (
    <section className={cn('relative bg-[var(--cyber-black)] border-y border-[var(--cyber-gray-500)]', className)}>
      <div className="flex flex-col md:flex-row">
        {features.map((feature, index) => (
          <div 
            key={feature.title} 
            className={cn(
              "relative flex-1 px-6 py-6 group cursor-pointer",
              "transition-all duration-300",
              "hover:bg-[var(--cyber-yellow)]"
            )}
          >
            {/* Title - changes color on hover */}
            <h3 className="font-[family-name:var(--font-orbitron)] text-sm md:text-base font-bold uppercase tracking-tight text-[var(--cyber-white)] group-hover:text-[var(--cyber-black)] transition-colors duration-300">
              {feature.title}
            </h3>

            {/* Angular separator */}
            {index < features.length - 1 && (
              <>
                {/* Desktop */}
                <div className="hidden md:flex absolute top-0 right-0 h-full items-center">
                  <div className="w-px h-full bg-[var(--cyber-gray-500)]" />
                  <div className="absolute top-1/2 -translate-y-1/2 right-0 translate-x-1/2 w-2 h-2 rotate-45 border-r border-t border-[var(--cyber-gray-500)] bg-[var(--cyber-black)]" />
                </div>
                {/* Mobile */}
                <div className="md:hidden absolute bottom-0 left-6 right-6 h-px bg-[var(--cyber-gray-500)]" />
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

// Full-width banner style
export function CyberFeatureStripBanner({ 
  className,
  features = defaultFeatures,
}: CyberFeatureStripProps) {
  return (
    <section className={cn('relative bg-[var(--cyber-yellow)] overflow-hidden', className)}>
      {/* Scanline effect */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)',
        }}
      />

      {/* Content */}
      <div className="relative flex flex-col lg:flex-row items-stretch">
        {features.map((feature, index) => (
          <div key={feature.title} className="relative flex-1 group">
            {/* Content */}
            <div className="px-6 lg:px-8 py-6 lg:py-8">
              {/* Title */}
              <h3 className="font-[family-name:var(--font-orbitron)] text-base md:text-lg font-black text-[var(--cyber-black)] uppercase tracking-tight mb-2">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="font-[family-name:var(--font-rajdhani)] text-sm text-[var(--cyber-black)] opacity-80">
                {feature.description}
              </p>
            </div>

            {/* Angular black separator */}
            {index < features.length - 1 && (
              <div className="hidden lg:block absolute top-0 right-0 h-full">
                <svg 
                  className="h-full w-8"
                  viewBox="0 0 32 100"
                  preserveAspectRatio="none"
                  fill="none"
                >
                  <path
                    d="M0 0 L16 0 L32 50 L16 100 L0 100"
                    fill="var(--cyber-black)"
                  />
                </svg>
              </div>
            )}

            {/* Mobile separator */}
            {index < features.length - 1 && (
              <div className="lg:hidden h-1 bg-[var(--cyber-black)] mx-6" 
                style={{ clipPath: 'polygon(0 0, 95% 0, 100% 50%, 95% 100%, 0 100%)' }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Corner cuts */}
      <div className="absolute top-0 left-0 w-4 h-4 bg-[var(--cyber-black)]" 
        style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
      />
      <div className="absolute top-0 right-0 w-4 h-4 bg-[var(--cyber-black)]" 
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
      />
      <div className="absolute bottom-0 left-0 w-4 h-4 bg-[var(--cyber-black)]" 
        style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }}
      />
      <div className="absolute bottom-0 right-0 w-4 h-4 bg-[var(--cyber-black)]" 
        style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
      />
    </section>
  );
}

export default CyberFeatureStrip;
