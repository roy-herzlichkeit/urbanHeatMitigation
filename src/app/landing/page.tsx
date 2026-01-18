'use client';

import Link from 'next/link';
import { CyberHero, CyberPanel, CyberDivider, CyberButton, CyberStatCard, CyberFeatureStrip, CyberFeatureStripBanner, CyberProductOverview, CyberFooter } from '@/components/ui';

export default function LandingPage() {
  return (
    <main className="bg-[var(--cyber-black)] pt-14 lg:pt-0">
      {/* Hero Section */}
      <CyberHero />

      {/* Feature Strip - Horizontal Bar */}
      <CyberFeatureStrip />

      {/* Product Overview - Yellow Section */}
      <CyberProductOverview />

      {/* Features Section */}
      <section className="relative py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-24">
        {/* Section Header */}
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 md:gap-4 mb-4">
            <div className="w-6 md:w-8 h-1 bg-[var(--cyber-cyan)]" />
            <span className="text-[9px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] text-[var(--cyber-cyan)] font-[family-name:var(--font-mono)]">
              // SYSTEM CAPABILITIES
            </span>
          </div>

          <h2 className="font-[family-name:var(--font-orbitron)] text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[var(--cyber-white)] mb-4 md:mb-6">
            WEAPONIZE <span className="text-[var(--cyber-yellow)]">DATA</span>
          </h2>

          <p className="text-base md:text-lg text-[var(--cyber-gray-200)] max-w-2xl mb-10 md:mb-16 font-[family-name:var(--font-rajdhani)]">
            Advanced simulation engine powered by satellite thermal imaging and 
            machine learning. See the heat. Understand the patterns. Deploy countermeasures.
          </p>

          {/* Feature Cards - Stack on mobile */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            <FeatureCard
              number="01"
              title="THERMAL MAPPING"
              description="Real-time satellite data visualization with sub-meter precision. Identify heat hotspots before they become crises."
              accent="cyan"
            />
            <FeatureCard
              number="02"
              title="SIMULATION ENGINE"
              description="Run what-if scenarios. Test tree canopy, cool roofs, green corridors. See temperature impact in real-time."
              accent="yellow"
            />
            <FeatureCard
              number="03"
              title="STRATEGIC DEPLOY"
              description="AI-powered recommendations for maximum cooling effect. Optimize budget allocation with precision targeting."
              accent="magenta"
            />
          </div>
        </div>
      </section>

      <CyberDivider variant="center" color="cyan" className="max-w-7xl mx-auto px-4 sm:px-6" />

      {/* Stats Section */}
      <section className="relative py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 md:mb-16">
            <span className="text-[9px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] text-[var(--cyber-magenta)] font-[family-name:var(--font-mono)] mb-4 block">
              // THREAT ASSESSMENT
            </span>
            <h2 className="font-[family-name:var(--font-orbitron)] text-2xl sm:text-3xl md:text-4xl font-bold text-[var(--cyber-white)]">
              THE NUMBERS DON&apos;T LIE
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
            <CyberStatCard
              label="Urban Population"
              value="68"
              unit="%"
              trend="negative"
              subtext="by 2050"
            />
            <CyberStatCard
              label="Heat Deaths"
              value="489K"
              unit="/yr"
              trend="negative"
              subtext="globally"
            />
            <CyberStatCard
              label="Cooling Potential"
              value="-5.2"
              unit="°C"
              trend="positive"
              subtext="with intervention"
            />
            <CyberStatCard
              label="ROI"
              value="4.2"
              unit="x"
              trend="positive"
              subtext="avg return"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-24 overflow-hidden">
        {/* Background Pattern */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `
              linear-gradient(90deg, var(--cyber-yellow) 1px, transparent 1px),
              linear-gradient(var(--cyber-yellow) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative max-w-4xl mx-auto text-center">
          <CyberPanel variant="yellow" glow className="p-6 sm:p-8 md:p-12">
            <span className="text-[9px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] text-[var(--cyber-yellow)] font-[family-name:var(--font-mono)] mb-4 block">
              // INITIALIZE PROTOCOL
            </span>
            
            <h2 className="font-[family-name:var(--font-orbitron)] text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[var(--cyber-white)] mb-4 md:mb-6">
              READY TO <span className="text-[var(--cyber-yellow)]">FIGHT BACK</span>?
            </h2>

            <p className="text-base md:text-lg text-[var(--cyber-gray-200)] mb-6 md:mb-8 max-w-2xl mx-auto font-[family-name:var(--font-rajdhani)]">
              Join city planners, climate scientists, and urban warriors 
              already using the system to cool their cities.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4">
              <Link href="/demo">
                <CyberButton variant="primary" size="lg" className="w-full sm:w-auto">
                  ACCESS DASHBOARD
                </CyberButton>
              </Link>
              <Link href="/how-it-works">
                <CyberButton variant="ghost" size="lg" className="w-full sm:w-auto">
                  LEARN MORE
                </CyberButton>
              </Link>
            </div>
          </CyberPanel>
        </div>
      </section>

      {/* Footer */}
      <CyberFooter />
    </main>
  );
}

// Feature Card Component
function FeatureCard({
  number,
  title,
  description,
  accent = 'cyan',
}: {
  number: string;
  title: string;
  description: string;
  accent?: 'cyan' | 'yellow' | 'magenta';
}) {
  const accentColors = {
    cyan: 'var(--cyber-cyan)',
    yellow: 'var(--cyber-yellow)',
    magenta: 'var(--cyber-magenta)',
  };

  return (
    <div 
      className="group relative p-6 bg-[var(--cyber-black-elevated)] border border-[var(--cyber-gray-500)] transition-all duration-300 hover:border-[var(--cyber-gray-400)]"
      style={{
        clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))',
      }}
    >
      {/* Corner Accent */}
      <div 
        className="absolute top-0 right-0 w-5 h-5 transition-all duration-300 group-hover:w-6 group-hover:h-6"
        style={{ 
          background: accentColors[accent],
          clipPath: 'polygon(100% 0, 0 0, 100% 100%)',
        }}
      />

      {/* Number */}
      <span 
        className="block text-5xl font-[family-name:var(--font-orbitron)] font-black mb-4 opacity-20 group-hover:opacity-40 transition-opacity duration-300"
        style={{ color: accentColors[accent] }}
      >
        {number}
      </span>

      {/* Title */}
      <h3 
        className="font-[family-name:var(--font-orbitron)] text-lg font-bold mb-3 text-[var(--cyber-white)] group-hover:text-[var(--cyber-white)] transition-colors duration-300"
      >
        {title}
      </h3>

      {/* Separator */}
      <div 
        className="w-8 h-0.5 mb-4 transition-all duration-300 group-hover:w-12"
        style={{ background: accentColors[accent] }}
      />

      {/* Description */}
      <p className="text-sm text-[var(--cyber-gray-200)] leading-relaxed font-[family-name:var(--font-rajdhani)]">
        {description}
      </p>
    </div>
  );
}
