'use client';

import { CyberButton } from '@/components/ui/CyberButton';
import { CyberPanel } from '@/components/ui/CyberPanel';
import { CyberDivider } from '@/components/ui/CyberDivider';
import Link from 'next/link';

export default function ComponentsDemo() {
  return (
    <main className="min-h-screen bg-[var(--cyber-black)] py-16 px-6">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center space-y-4">
          <p className="text-[var(--cyber-cyan)] text-xs tracking-[0.3em] uppercase font-mono">
            {"// DESIGN_SYSTEM"}
          </p>
          <h1 className="text-5xl font-[family-name:var(--font-orbitron)] font-black text-[var(--cyber-white)] tracking-tight">
            CYBER<span className="text-[var(--cyber-yellow)]">BUTTON</span>
          </h1>
          <p className="text-[var(--cyber-gray-400)] max-w-lg mx-auto">
            Reusable button system with multiple variants, sizes, and effects
          </p>
        </div>

        <CyberDivider variant="scan" />

        {/* Button Variants Section */}
        <section className="space-y-8">
          <h2 className="text-2xl font-[family-name:var(--font-orbitron)] font-bold text-[var(--cyber-white)] tracking-wide">
            <span className="text-[var(--cyber-cyan)]">{"//"}</span> VARIANTS
          </h2>

          <CyberPanel variant="cyan" className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
              {/* Primary */}
              <div className="space-y-4 text-center">
                <CyberButton variant="primary">PRIMARY</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs uppercase tracking-wide">
                  Main actions
                </p>
              </div>

              {/* Secondary */}
              <div className="space-y-4 text-center">
                <CyberButton variant="secondary">SECONDARY</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs uppercase tracking-wide">
                  Alternate actions
                </p>
              </div>

              {/* Danger */}
              <div className="space-y-4 text-center">
                <CyberButton variant="danger">DANGER</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs uppercase tracking-wide">
                  Destructive
                </p>
              </div>

              {/* Ghost */}
              <div className="space-y-4 text-center">
                <CyberButton variant="ghost">GHOST</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs uppercase tracking-wide">
                  Subtle actions
                </p>
              </div>

              {/* Outline */}
              <div className="space-y-4 text-center">
                <CyberButton variant="outline">OUTLINE</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs uppercase tracking-wide">
                  Minimal style
                </p>
              </div>
            </div>
          </CyberPanel>
        </section>

        {/* Button Sizes Section */}
        <section className="space-y-8">
          <h2 className="text-2xl font-[family-name:var(--font-orbitron)] font-bold text-[var(--cyber-white)] tracking-wide">
            <span className="text-[var(--cyber-cyan)]">{"//"}</span> SIZES
          </h2>

          <CyberPanel variant="cyan" className="p-8">
            <div className="flex flex-wrap items-end justify-center gap-6">
              <div className="space-y-3 text-center">
                <CyberButton variant="primary" size="sm">SM</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">Small</p>
              </div>
              <div className="space-y-3 text-center">
                <CyberButton variant="primary" size="md">MEDIUM</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">Default</p>
              </div>
              <div className="space-y-3 text-center">
                <CyberButton variant="primary" size="lg">LARGE</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">Large</p>
              </div>
              <div className="space-y-3 text-center">
                <CyberButton variant="primary" size="xl">EXTRA LARGE</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">X-Large</p>
              </div>
            </div>
          </CyberPanel>
        </section>

        {/* All Sizes × All Variants */}
        <section className="space-y-8">
          <h2 className="text-2xl font-[family-name:var(--font-orbitron)] font-bold text-[var(--cyber-white)] tracking-wide">
            <span className="text-[var(--cyber-cyan)]">{"//"}</span> SIZE_MATRIX
          </h2>

          <CyberPanel variant="cyan" className="p-8 overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-[var(--cyber-gray-500)] text-xs uppercase tracking-wide">
                  <th className="text-left py-4 pr-6">Size</th>
                  <th className="text-center py-4 px-4">Primary</th>
                  <th className="text-center py-4 px-4">Secondary</th>
                  <th className="text-center py-4 px-4">Danger</th>
                  <th className="text-center py-4 px-4">Ghost</th>
                </tr>
              </thead>
              <tbody>
                {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
                  <tr key={size} className="border-t border-[var(--cyber-gray-800)]">
                    <td className="py-6 pr-6 text-[var(--cyber-gray-400)] font-mono text-sm">
                      {size.toUpperCase()}
                    </td>
                    <td className="py-6 px-4 text-center">
                      <CyberButton variant="primary" size={size}>ACTION</CyberButton>
                    </td>
                    <td className="py-6 px-4 text-center">
                      <CyberButton variant="secondary" size={size}>ACTION</CyberButton>
                    </td>
                    <td className="py-6 px-4 text-center">
                      <CyberButton variant="danger" size={size}>ACTION</CyberButton>
                    </td>
                    <td className="py-6 px-4 text-center">
                      <CyberButton variant="ghost" size={size}>ACTION</CyberButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CyberPanel>
        </section>

        {/* States Section */}
        <section className="space-y-8">
          <h2 className="text-2xl font-[family-name:var(--font-orbitron)] font-bold text-[var(--cyber-white)] tracking-wide">
            <span className="text-[var(--cyber-cyan)]">{"//"}</span> STATES
          </h2>

          <CyberPanel variant="cyan" className="p-8">
            <div className="flex flex-wrap items-center justify-center gap-6">
              <div className="space-y-3 text-center">
                <CyberButton variant="primary">DEFAULT</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">Normal</p>
              </div>
              <div className="space-y-3 text-center">
                <CyberButton variant="primary" loading>LOADING</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">Processing</p>
              </div>
              <div className="space-y-3 text-center">
                <CyberButton variant="primary" disabled>DISABLED</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">Disabled</p>
              </div>
              <div className="space-y-3 text-center">
                <CyberButton variant="primary" glitch>GLITCH</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">With glitch</p>
              </div>
              <div className="space-y-3 text-center">
                <CyberButton variant="primary" glow={false}>NO GLOW</CyberButton>
                <p className="text-[var(--cyber-gray-500)] text-xs">Glow off</p>
              </div>
            </div>
          </CyberPanel>
        </section>

        {/* With Icons */}
        <section className="space-y-8">
          <h2 className="text-2xl font-[family-name:var(--font-orbitron)] font-bold text-[var(--cyber-white)] tracking-wide">
            <span className="text-[var(--cyber-cyan)]">{"//"}</span> WITH_ICONS
          </h2>

          <CyberPanel variant="cyan" className="p-8">
            <div className="flex flex-wrap items-center justify-center gap-6">
              <CyberButton 
                variant="primary" 
                iconLeft={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                }
              >
                LAUNCH
              </CyberButton>

              <CyberButton 
                variant="secondary"
                iconRight={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                }
              >
                CONTINUE
              </CyberButton>

              <CyberButton 
                variant="danger"
                iconLeft={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                }
              >
                DELETE
              </CyberButton>

              <CyberButton 
                variant="ghost"
                iconLeft={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                }
              >
                SETTINGS
              </CyberButton>
            </div>
          </CyberPanel>
        </section>

        {/* Usage Examples */}
        <section className="space-y-8">
          <h2 className="text-2xl font-[family-name:var(--font-orbitron)] font-bold text-[var(--cyber-white)] tracking-wide">
            <span className="text-[var(--cyber-cyan)]">{"//"}</span> REAL_WORLD_USAGE
          </h2>

          <CyberPanel variant="cyan" className="p-8">
            <div className="space-y-8">
              {/* CTA Group */}
              <div className="flex flex-wrap items-center justify-center gap-4">
                <CyberButton variant="primary" size="lg">
                  START SIMULATION
                </CyberButton>
                <CyberButton variant="secondary" size="lg">
                  VIEW DOCUMENTATION
                </CyberButton>
              </div>

              <CyberDivider variant="simple" />

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3">
                <CyberButton variant="ghost" size="sm">
                  CANCEL
                </CyberButton>
                <CyberButton variant="danger" size="sm">
                  RESET ALL
                </CyberButton>
                <CyberButton variant="primary" size="sm">
                  SAVE CHANGES
                </CyberButton>
              </div>

              <CyberDivider variant="simple" />

              {/* Navigation Group */}
              <div className="flex items-center justify-between">
                <CyberButton 
                  variant="outline" 
                  size="md"
                  iconLeft={
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  }
                >
                  PREVIOUS
                </CyberButton>
                <CyberButton 
                  variant="primary" 
                  size="md"
                  iconRight={
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  }
                >
                  NEXT STEP
                </CyberButton>
              </div>
            </div>
          </CyberPanel>
        </section>

        {/* Code Example */}
        <section className="space-y-8">
          <h2 className="text-2xl font-[family-name:var(--font-orbitron)] font-bold text-[var(--cyber-white)] tracking-wide">
            <span className="text-[var(--cyber-cyan)]">{"//"}</span> CODE_USAGE
          </h2>

          <CyberPanel variant="cyan" className="p-8">
            <pre className="font-mono text-sm text-[var(--cyber-gray-300)] overflow-x-auto">
              <code>{`import { CyberButton } from '@/components/ui/CyberButton';

// Basic usage
<CyberButton variant="primary">ACTION</CyberButton>
<CyberButton variant="secondary">CANCEL</CyberButton>
<CyberButton variant="danger">DELETE</CyberButton>

// With size
<CyberButton variant="primary" size="lg">LARGE</CyberButton>

// With icons
<CyberButton 
  variant="primary"
  iconLeft={<YourIcon />}
  iconRight={<ArrowIcon />}
>
  CONTINUE
</CyberButton>

// States
<CyberButton loading>PROCESSING...</CyberButton>
<CyberButton disabled>DISABLED</CyberButton>
<CyberButton glitch>GLITCH EFFECT</CyberButton>
<CyberButton glow={false}>NO GLOW</CyberButton>`}</code>
            </pre>
          </CyberPanel>
        </section>

        <CyberDivider variant="angular" color="yellow" />

        {/* Back to home */}
        <div className="text-center">
          <Link href="/landing">
            <CyberButton variant="secondary">
              ← BACK TO LANDING
            </CyberButton>
          </Link>
        </div>
      </div>
    </main>
  );
}
