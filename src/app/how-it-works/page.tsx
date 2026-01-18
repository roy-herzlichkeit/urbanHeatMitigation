'use client';

import Link from 'next/link';
import { CyberFooter } from '@/components/ui';

const steps = [
  {
    number: '01',
    title: 'SCAN CITY',
    description: 'Upload city boundaries or select from database. System ingests satellite thermal imagery, building footprints, vegetation indices, and road networks.',
    status: 'INPUT',
    details: ['Satellite thermal data', 'Building footprints', 'Vegetation index', 'Road network mesh'],
  },
  {
    number: '02',
    title: 'DETECT HOTSPOTS',
    description: 'AI-powered analysis identifies heat accumulation zones. Machine learning models trained on 10,000+ urban thermal profiles.',
    status: 'PROCESSING',
    details: ['Thermal anomaly detection', 'Pattern recognition', 'Risk classification', 'Priority ranking'],
  },
  {
    number: '03',
    title: 'APPLY INTERVENTIONS',
    description: 'Select cooling strategies from intervention library. Drag-and-drop deployment on interactive city map. Mix and match for optimal coverage.',
    status: 'CONFIGURE',
    details: ['Tree canopy expansion', 'Cool roof adoption', 'Green corridors', 'Water features'],
  },
  {
    number: '04',
    title: 'SIMULATE COOLING',
    description: 'Physics-based thermal simulation shows temperature delta. See impact in real-time. Export reports for stakeholders and city planners.',
    status: 'OUTPUT',
    details: ['Temperature projection', 'Cost-benefit analysis', 'Timeline forecast', 'Export reports'],
  },
];

function PipelineConnector({ isLast }: { isLast: boolean }) {
  if (isLast) return null;
  
  return (
    <div className="hidden lg:flex flex-col items-center justify-center px-4">
      <div className="relative w-16 h-12">
        <div className="absolute top-1/2 left-0 w-full h-px bg-[var(--cyber-cyan)] opacity-60" />
        <div 
          className="absolute top-1/2 left-0 w-3 h-3 -translate-y-1/2 bg-[var(--cyber-cyan)] animate-pipeline-pulse"
          style={{ 
            boxShadow: '0 0 10px var(--cyber-cyan)',
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
          }} 
        />
        <div 
          className="absolute top-1/2 right-0 -translate-y-1/2 w-0 h-0"
          style={{
            borderTop: '6px solid transparent',
            borderBottom: '6px solid transparent',
            borderLeft: '10px solid var(--cyber-cyan)',
          }}
        />
      </div>
    </div>
  );
}

function VerticalConnector() {
  return (
    <div className="lg:hidden flex justify-center py-4">
      <div className="relative h-16 w-px bg-[var(--cyber-cyan)] opacity-60">
        <div 
          className="absolute left-1/2 top-0 w-3 h-3 -translate-x-1/2 bg-[var(--cyber-cyan)] animate-pipeline-pulse-down"
          style={{ 
            boxShadow: '0 0 10px var(--cyber-cyan)',
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
          }} 
        />
        <div 
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0"
          style={{
            borderLeft: '6px solid transparent',
            borderRight: '6px solid transparent',
            borderTop: '10px solid var(--cyber-cyan)',
          }}
        />
      </div>
    </div>
  );
}

function StepCard({ step, index }: { step: typeof steps[0]; index: number }) {
  return (
    <div className="relative group h-full">
      <div className="absolute -inset-1 bg-gradient-to-r from-[var(--cyber-cyan)] to-[var(--cyber-yellow)] opacity-0 group-hover:opacity-30 blur-sm transition-opacity duration-300" />
      
      <div 
        className="relative h-full bg-[var(--cyber-black)] border border-[var(--cyber-cyan)]/50 group-hover:border-[var(--cyber-cyan)] transition-colors duration-300 overflow-hidden"
        style={{
          clipPath: 'polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))',
        }}
      >
        <div className="absolute top-0 left-0 right-4 h-px bg-gradient-to-r from-[var(--cyber-cyan)] via-[var(--cyber-cyan)]/50 to-transparent" />
        
        <div className="absolute top-0 left-0 w-4 h-px bg-[var(--cyber-yellow)]" />
        <div className="absolute top-0 left-0 w-px h-4 bg-[var(--cyber-yellow)]" />
        <div className="absolute bottom-0 right-0 w-4 h-px bg-[var(--cyber-yellow)]" />
        <div className="absolute bottom-0 right-0 w-px h-4 bg-[var(--cyber-yellow)]" />
        
        <div className="p-5 pb-6">
          <div className="flex items-start justify-between mb-4 gap-2">
            <div className="relative shrink-0">
              <span 
                className="font-[family-name:var(--font-orbitron)] text-4xl font-black text-[var(--cyber-yellow)]"
                style={{
                  textShadow: '0 0 20px var(--cyber-yellow), 0 0 40px var(--cyber-yellow)',
                }}
              >
                {step.number}
              </span>
              <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-[var(--cyber-yellow)]" />
            </div>
            
            <div className="px-2 py-1 border border-[var(--cyber-cyan)]/50 bg-[var(--cyber-cyan)]/10 shrink-0">
              <span className="text-[10px] font-[family-name:var(--font-mono)] text-[var(--cyber-cyan)] tracking-wider whitespace-nowrap">
                {step.status}
              </span>
            </div>
          </div>
          
          <h3 className="font-[family-name:var(--font-orbitron)] text-lg font-bold text-[var(--cyber-white)] mb-2 tracking-wide leading-tight">
            {step.title}
          </h3>
          
          <p className="font-[family-name:var(--font-rajdhani)] text-sm text-[var(--cyber-gray-300)] leading-relaxed mb-4">
            {step.description}
          </p>
          
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-px bg-[var(--cyber-cyan)]/50" />
            <div className="w-1 h-1 bg-[var(--cyber-cyan)] rotate-45" />
            <div className="flex-1 h-px bg-[var(--cyber-gray-700)]" />
          </div>
          
          <ul className="space-y-1.5">
            {step.details.map((detail, i) => (
              <li key={i} className="flex items-center gap-2 text-xs font-[family-name:var(--font-mono)] text-[var(--cyber-gray-400)]">
                <span className="text-[var(--cyber-cyan)] shrink-0">&gt;</span>
                <span className="truncate">{detail}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="absolute bottom-0 left-4 right-4 h-1 bg-[var(--cyber-gray-800)] overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[var(--cyber-cyan)] to-[var(--cyber-yellow)] group-hover:animate-progress-scan"
            style={{ width: `${(index + 1) * 25}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[var(--cyber-black)]">
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(var(--cyber-cyan) 1px, transparent 1px), linear-gradient(90deg, var(--cyber-cyan) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />
      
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
            <span className="text-sm font-[family-name:var(--font-rajdhani)] text-[var(--cyber-cyan)]">
              HOW IT WORKS
            </span>
            <Link href="/impact" className="text-sm font-[family-name:var(--font-rajdhani)] text-[var(--cyber-gray-400)] hover:text-[var(--cyber-cyan)] transition-colors">
              IMPACT
            </Link>
            <Link href="/demo" className="text-sm font-[family-name:var(--font-rajdhani)] text-[var(--cyber-gray-400)] hover:text-[var(--cyber-cyan)] transition-colors">
              DEMO
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-12 h-px bg-[var(--cyber-cyan)]" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--cyber-cyan)] font-[family-name:var(--font-mono)]">
                // SYSTEM PIPELINE
              </span>
              <div className="w-12 h-px bg-[var(--cyber-cyan)]" />
            </div>
            
            <h1 className="font-[family-name:var(--font-orbitron)] text-4xl md:text-5xl lg:text-6xl font-black text-[var(--cyber-white)] mb-6">
              HOW IT <span className="text-[var(--cyber-yellow)]" style={{ textShadow: '0 0 30px var(--cyber-yellow)' }}>WORKS</span>
            </h1>
            
            <p className="font-[family-name:var(--font-rajdhani)] text-lg text-[var(--cyber-gray-300)] max-w-2xl mx-auto">
              From raw satellite data to actionable cooling strategies. 
              Four steps to transform your city&apos;s thermal landscape.
            </p>
          </div>

          <div className="lg:flex lg:items-stretch lg:justify-center lg:gap-0">
            {steps.map((step, index) => (
              <div key={step.number} className="flex flex-col lg:flex-row lg:items-stretch">
                <div className="lg:w-64 xl:w-72">
                  <StepCard step={step} index={index} />
                </div>
                
                {index < steps.length - 1 && <VerticalConnector />}
                <PipelineConnector isLast={index === steps.length - 1} />
              </div>
            ))}
          </div>

          <div className="mt-20 text-center">
            <div className="inline-block relative">
              <div className="absolute -inset-1 bg-[var(--cyber-yellow)] opacity-20 blur-md" />
              
              <Link 
                href="/demo" 
                className="relative inline-flex items-center gap-4 px-8 py-4 bg-[var(--cyber-yellow)] text-[var(--cyber-black)] font-[family-name:var(--font-orbitron)] font-bold text-sm uppercase tracking-wider hover:bg-[var(--cyber-white)] transition-colors"
                style={{
                  clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))',
                }}
              >
                <span>INITIATE SCAN</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="square" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <CyberFooter />
    </div>
  );
}
