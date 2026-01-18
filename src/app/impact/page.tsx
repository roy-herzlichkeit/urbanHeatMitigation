'use client';

import Link from 'next/link';
import { CyberFooter } from '@/components/ui';

const stats = [
  {
    value: '5.2',
    unit: '°C',
    label: 'REDUCTION',
    description: 'Average temperature decrease in pilot zones after implementing recommended interventions over 18-month period.',
    color: 'cyan',
    size: 'large',
  },
  {
    value: '34',
    unit: '%',
    label: 'ENERGY SAVED',
    description: 'Reduction in cooling-related energy consumption across monitored buildings.',
    color: 'green',
    size: 'medium',
  },
  {
    value: '847',
    unit: 'K',
    label: 'AREAS PROTECTED',
    description: 'Square kilometers of urban area now under active thermal monitoring and mitigation.',
    color: 'yellow',
    size: 'medium',
  },
  {
    value: '12',
    unit: 'M',
    label: 'LIVES IMPACTED',
    description: 'Residents benefiting from cooler urban environments and reduced heat stress exposure.',
    color: 'magenta',
    size: 'small',
  },
  {
    value: '2.1',
    unit: 'B',
    label: 'COST SAVINGS',
    description: 'Projected annual savings in healthcare and energy costs across deployed cities.',
    color: 'cyan',
    size: 'small',
  },
  {
    value: '156',
    unit: '+',
    label: 'CITIES ACTIVE',
    description: 'Urban centers worldwide utilizing UHIMP for heat mitigation planning.',
    color: 'yellow',
    size: 'small',
  },
];

type ColorType = 'cyan' | 'yellow' | 'magenta' | 'green';

function getColorStyles(color: ColorType) {
  const colors = {
    cyan: {
      text: 'text-[var(--cyber-cyan)]',
      glow: '0 0 40px var(--cyber-cyan), 0 0 80px var(--cyber-cyan), 0 0 120px rgba(0,234,255,0.3)',
      border: 'border-[var(--cyber-cyan)]/30',
      bg: 'bg-[var(--cyber-cyan)]/5',
      accent: 'bg-[var(--cyber-cyan)]',
    },
    yellow: {
      text: 'text-[var(--cyber-yellow)]',
      glow: '0 0 40px var(--cyber-yellow), 0 0 80px var(--cyber-yellow), 0 0 120px rgba(252,238,9,0.3)',
      border: 'border-[var(--cyber-yellow)]/30',
      bg: 'bg-[var(--cyber-yellow)]/5',
      accent: 'bg-[var(--cyber-yellow)]',
    },
    magenta: {
      text: 'text-[var(--cyber-magenta)]',
      glow: '0 0 40px var(--cyber-magenta), 0 0 80px var(--cyber-magenta), 0 0 120px rgba(255,0,85,0.3)',
      border: 'border-[var(--cyber-magenta)]/30',
      bg: 'bg-[var(--cyber-magenta)]/5',
      accent: 'bg-[var(--cyber-magenta)]',
    },
    green: {
      text: 'text-[var(--cyber-green)]',
      glow: '0 0 40px var(--cyber-green), 0 0 80px var(--cyber-green), 0 0 120px rgba(0,255,157,0.3)',
      border: 'border-[var(--cyber-green)]/30',
      bg: 'bg-[var(--cyber-green)]/5',
      accent: 'bg-[var(--cyber-green)]',
    },
  };
  return colors[color];
}

function StatCard({ stat, index }: { stat: typeof stats[0]; index: number }) {
  const colorStyles = getColorStyles(stat.color as ColorType);
  
  const sizeClasses = {
    large: 'text-8xl md:text-9xl',
    medium: 'text-6xl md:text-7xl',
    small: 'text-5xl md:text-6xl',
  };

  return (
    <div className={`relative group ${stat.size === 'large' ? 'md:col-span-2 md:row-span-2' : ''}`}>
      {/* Outer glow on hover */}
      <div className={`absolute -inset-px ${colorStyles.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      
      {/* Main card */}
      <div className={`relative h-full border ${colorStyles.border} ${colorStyles.bg} backdrop-blur-sm`}>
        {/* Corner decorations */}
        <div className={`absolute top-0 left-0 w-6 h-px ${colorStyles.accent}`} />
        <div className={`absolute top-0 left-0 w-px h-6 ${colorStyles.accent}`} />
        <div className={`absolute bottom-0 right-0 w-6 h-px ${colorStyles.accent}`} />
        <div className={`absolute bottom-0 right-0 w-px h-6 ${colorStyles.accent}`} />
        
        {/* Scan line effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100">
          <div 
            className={`absolute left-0 right-0 h-px ${colorStyles.accent} opacity-50 animate-[scanDown_2s_linear_infinite]`}
            style={{ top: '-1px' }}
          />
        </div>
        
        {/* Content */}
        <div className={`p-6 md:p-8 ${stat.size === 'large' ? 'md:p-12' : ''}`}>
          {/* Index marker */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-[10px] font-[family-name:var(--font-mono)] text-[var(--cyber-gray-500)]">
              [{String(index + 1).padStart(2, '0')}]
            </span>
            <div className="flex-1 h-px bg-[var(--cyber-gray-800)]" />
            <div className={`w-2 h-2 ${colorStyles.accent} animate-pulse`} />
          </div>
          
          {/* Main stat */}
          <div className="mb-4">
            <div className="flex items-baseline gap-2">
              <span 
                className={`font-[family-name:var(--font-orbitron)] font-black ${sizeClasses[stat.size as keyof typeof sizeClasses]} ${colorStyles.text} leading-none tracking-tighter`}
                style={{ textShadow: colorStyles.glow }}
              >
                {stat.value}
              </span>
              <span 
                className={`font-[family-name:var(--font-orbitron)] font-bold text-2xl md:text-3xl ${colorStyles.text} opacity-80`}
                style={{ textShadow: colorStyles.glow }}
              >
                {stat.unit}
              </span>
            </div>
          </div>
          
          {/* Label */}
          <div className="mb-4">
            <h3 className="font-[family-name:var(--font-orbitron)] text-lg md:text-xl font-bold text-[var(--cyber-white)] tracking-wider">
              {stat.label}
            </h3>
            <div className={`w-16 h-0.5 ${colorStyles.accent} mt-2`} />
          </div>
          
          {/* Description */}
          <p className="font-[family-name:var(--font-rajdhani)] text-sm text-[var(--cyber-gray-300)] leading-relaxed">
            {stat.description}
          </p>
          
          {/* Bottom telemetry */}
          <div className="flex items-center gap-2 mt-6 pt-4 border-t border-[var(--cyber-gray-800)]">
            <span className="text-[10px] font-[family-name:var(--font-mono)] text-[var(--cyber-gray-500)]">
              LIVE
            </span>
            <div className={`w-1.5 h-1.5 rounded-full ${colorStyles.accent} animate-pulse`} />
            <span className="text-[10px] font-[family-name:var(--font-mono)] text-[var(--cyber-gray-600)]">
              STREAM.ACTIVE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ImpactPage() {
  return (
    <div className="min-h-screen bg-[var(--cyber-black)]">
      {/* Background grid */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.02]"
        style={{
          backgroundImage: 'linear-gradient(var(--cyber-cyan) 1px, transparent 1px), linear-gradient(90deg, var(--cyber-cyan) 1px, transparent 1px)',
          backgroundSize: '100px 100px',
        }}
      />
      
      {/* Radial gradient overlay */}
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 30% 20%, rgba(0,234,255,0.05) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(252,238,9,0.03) 0%, transparent 50%)',
        }}
      />
      
      {/* Header */}
      <header className="relative z-50 border-b border-[var(--cyber-gray-800)]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-2 h-8 bg-[var(--cyber-yellow)]" />
            <span className="font-[family-name:var(--font-orbitron)] text-lg font-bold text-[var(--cyber-white)]">
              UHIMP
            </span>
          </div>
          <nav className="flex items-center gap-8">
            <Link href="/landing" className="text-sm font-[family-name:var(--font-rajdhani)] text-[var(--cyber-gray-400)] hover:text-[var(--cyber-cyan)] transition-colors">
              HOME
            </Link>
            <Link href="/how-it-works" className="text-sm font-[family-name:var(--font-rajdhani)] text-[var(--cyber-gray-400)] hover:text-[var(--cyber-cyan)] transition-colors">
              HOW IT WORKS
            </Link>
            <span className="text-sm font-[family-name:var(--font-rajdhani)] text-[var(--cyber-cyan)]">
              IMPACT
            </span>
            <Link href="/demo" className="text-sm font-[family-name:var(--font-rajdhani)] text-[var(--cyber-gray-400)] hover:text-[var(--cyber-cyan)] transition-colors">
              DEMO
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="mb-16">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-px bg-[var(--cyber-cyan)]" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--cyber-cyan)] font-[family-name:var(--font-mono)]">
                // SYSTEM TELEMETRY
              </span>
            </div>
            
            <h1 className="font-[family-name:var(--font-orbitron)] text-4xl md:text-5xl lg:text-6xl font-black text-[var(--cyber-white)] mb-6">
              MEASURED <span className="text-[var(--cyber-yellow)]" style={{ textShadow: '0 0 30px var(--cyber-yellow)' }}>IMPACT</span>
            </h1>
            
            <p className="font-[family-name:var(--font-rajdhani)] text-lg text-[var(--cyber-gray-300)] max-w-2xl">
              Real-time metrics from deployed urban cooling initiatives. 
              Every number represents lives improved, energy conserved, and cities transformed.
            </p>
            
            {/* Status bar */}
            <div className="flex items-center gap-6 mt-8 py-3 px-4 border border-[var(--cyber-gray-800)] bg-[var(--cyber-black)]/50 w-fit">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[var(--cyber-green)] animate-pulse" />
                <span className="text-xs font-[family-name:var(--font-mono)] text-[var(--cyber-gray-400)]">
                  ALL SYSTEMS NOMINAL
                </span>
              </div>
              <div className="w-px h-4 bg-[var(--cyber-gray-700)]" />
              <span className="text-xs font-[family-name:var(--font-mono)] text-[var(--cyber-gray-500)]">
                LAST UPDATE: 2.3s AGO
              </span>
            </div>
          </div>

          {/* Asymmetric Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {/* Large stat - spans 2 cols and 2 rows on desktop */}
            <div className="md:col-span-2 md:row-span-2">
              <StatCard stat={stats[0]} index={0} />
            </div>
            
            {/* Medium stats */}
            <div>
              <StatCard stat={stats[1]} index={1} />
            </div>
            <div>
              <StatCard stat={stats[2]} index={2} />
            </div>
            
            {/* Small stats row */}
            {stats.slice(3).map((stat, i) => (
              <div key={stat.label}>
                <StatCard stat={stat} index={i + 3} />
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="mt-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 py-8 border-t border-[var(--cyber-gray-800)]">
            <div>
              <h3 className="font-[family-name:var(--font-orbitron)] text-xl font-bold text-[var(--cyber-white)] mb-2">
                JOIN THE NETWORK
              </h3>
              <p className="font-[family-name:var(--font-rajdhani)] text-sm text-[var(--cyber-gray-400)]">
                Connect your city to the global thermal monitoring grid.
              </p>
            </div>
            
            <Link 
              href="/demo" 
              className="inline-flex items-center gap-4 px-8 py-4 bg-[var(--cyber-yellow)] text-[var(--cyber-black)] font-[family-name:var(--font-orbitron)] font-bold text-sm uppercase tracking-wider hover:bg-[var(--cyber-white)] transition-colors"
              style={{
                clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))',
              }}
            >
              <span>REQUEST ACCESS</span>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="square" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>
      </main>

      <CyberFooter />
    </div>
  );
}
