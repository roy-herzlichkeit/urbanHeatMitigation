'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DemoPage() {
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [bootSequence, setBootSequence] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isLaunching) {
      const intervals = [200, 400, 600, 800, 1000];
      intervals.forEach((delay, index) => {
        setTimeout(() => setBootSequence(index + 1), delay);
      });
      
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    }
  }, [isLaunching, router]);

  const handleLaunch = () => {
    setIsLaunching(true);
  };

  return (
    <div className="fixed inset-0 bg-[var(--cyber-black)] overflow-hidden">
      {/* Animated grid background */}
      <div 
        className="absolute inset-0 animate-grid-pulse"
        style={{
          backgroundImage: 'linear-gradient(var(--cyber-cyan) 1px, transparent 1px), linear-gradient(90deg, var(--cyber-cyan) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      {/* Radial vignette */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, var(--cyber-black) 70%)',
        }}
      />

      {/* Scanline overlay */}
      <div 
        className="absolute inset-0 pointer-events-none animate-scanlines"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)',
        }}
      />

      {/* Moving scanline */}
      <div 
        className="absolute left-0 right-0 h-[2px] bg-[var(--cyber-cyan)] opacity-20 pointer-events-none animate-scanline-move"
        style={{
          boxShadow: '0 0 20px var(--cyber-cyan), 0 0 40px var(--cyber-cyan)',
        }}
      />

      {/* Corner brackets */}
      <div className="absolute top-8 left-8 w-16 h-16">
        <div className="absolute top-0 left-0 w-full h-px bg-[var(--cyber-cyan)] opacity-50" />
        <div className="absolute top-0 left-0 w-px h-full bg-[var(--cyber-cyan)] opacity-50" />
      </div>
      <div className="absolute top-8 right-8 w-16 h-16">
        <div className="absolute top-0 right-0 w-full h-px bg-[var(--cyber-cyan)] opacity-50" />
        <div className="absolute top-0 right-0 w-px h-full bg-[var(--cyber-cyan)] opacity-50" />
      </div>
      <div className="absolute bottom-8 left-8 w-16 h-16">
        <div className="absolute bottom-0 left-0 w-full h-px bg-[var(--cyber-cyan)] opacity-50" />
        <div className="absolute bottom-0 left-0 w-px h-full bg-[var(--cyber-cyan)] opacity-50" />
      </div>
      <div className="absolute bottom-8 right-8 w-16 h-16">
        <div className="absolute bottom-0 right-0 w-full h-px bg-[var(--cyber-cyan)] opacity-50" />
        <div className="absolute bottom-0 right-0 w-px h-full bg-[var(--cyber-cyan)] opacity-50" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        {/* System identifier */}
        <div 
          className={`mb-8 transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
          style={{ transitionDelay: '200ms' }}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-px bg-[var(--cyber-cyan)]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-[var(--cyber-cyan)] font-[family-name:var(--font-mono)]">
              UHIMP // URBAN HEAT ISLAND MITIGATION PLANNER
            </span>
            <div className="w-12 h-px bg-[var(--cyber-cyan)]" />
          </div>
        </div>

        {/* Main headline */}
        <div 
          className={`text-center mb-12 transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          style={{ transitionDelay: '400ms' }}
        >
          <h1 className="font-[family-name:var(--font-orbitron)] text-4xl md:text-6xl lg:text-7xl font-black text-[var(--cyber-white)] leading-[0.9] tracking-tight">
            <span className="block">ACCESS</span>
            <span className="block text-[var(--cyber-yellow)]" style={{ textShadow: '0 0 40px var(--cyber-yellow), 0 0 80px var(--cyber-yellow)' }}>
              CITY CONTROL
            </span>
            <span className="block">SYSTEM</span>
          </h1>
        </div>

        {/* Decorative line */}
        <div 
          className={`w-64 h-px bg-gradient-to-r from-transparent via-[var(--cyber-cyan)] to-transparent mb-12 transition-all duration-1000 ${isLoaded ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'}`}
          style={{ transitionDelay: '600ms' }}
        />

        {/* Status text */}
        <div 
          className={`mb-12 transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          style={{ transitionDelay: '800ms' }}
        >
          <p className="text-center font-[family-name:var(--font-rajdhani)] text-lg text-[var(--cyber-gray-300)] max-w-md">
            Thermal monitoring and urban cooling simulation platform.
            <br />
            <span className="text-[var(--cyber-cyan)]">Authorization required.</span>
          </p>
        </div>

        {/* CTA Button */}
        <div 
          className={`transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          style={{ transitionDelay: '1000ms' }}
        >
          <button
            onClick={handleLaunch}
            disabled={isLaunching}
            className="group relative"
          >
            {/* Button glow */}
            <div className="absolute -inset-2 bg-[var(--cyber-yellow)] opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-500" />
            
            {/* Button */}
            <div 
              className={`relative px-12 py-5 bg-[var(--cyber-yellow)] text-[var(--cyber-black)] font-[family-name:var(--font-orbitron)] font-bold text-lg uppercase tracking-wider transition-all duration-300 ${isLaunching ? 'bg-[var(--cyber-cyan)] animate-pulse' : 'hover:bg-[var(--cyber-white)]'}`}
              style={{
                clipPath: 'polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))',
              }}
            >
              <span className="flex items-center gap-4">
                {isLaunching ? (
                  <>
                    <span>INITIALIZING</span>
                    <span className="font-[family-name:var(--font-mono)]">...</span>
                  </>
                ) : (
                  <>
                    <span>LAUNCH PLANNER</span>
                    <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="square" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </>
                )}
              </span>
            </div>

            {/* Corner accents */}
            <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-[var(--cyber-yellow)] opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-[var(--cyber-yellow)] opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-[var(--cyber-yellow)] opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-[var(--cyber-yellow)] opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>

        {/* Boot sequence overlay */}
        {isLaunching && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--cyber-black)]">
            <div className="text-left font-[family-name:var(--font-mono)] text-sm text-[var(--cyber-cyan)]">
              <div className={`transition-opacity duration-200 ${bootSequence >= 1 ? 'opacity-100' : 'opacity-0'}`}>
                &gt; ESTABLISHING CONNECTION...
              </div>
              <div className={`transition-opacity duration-200 ${bootSequence >= 2 ? 'opacity-100' : 'opacity-0'}`}>
                &gt; LOADING THERMAL DATA...
              </div>
              <div className={`transition-opacity duration-200 ${bootSequence >= 3 ? 'opacity-100' : 'opacity-0'}`}>
                &gt; INITIALIZING SIMULATION ENGINE...
              </div>
              <div className={`transition-opacity duration-200 ${bootSequence >= 4 ? 'opacity-100' : 'opacity-0'}`}>
                &gt; CALIBRATING SENSORS...
              </div>
              <div className={`transition-opacity duration-200 ${bootSequence >= 5 ? 'opacity-100' : 'opacity-0'}`}>
                <span className="text-[var(--cyber-green)]">&gt; SYSTEM READY</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom status bar */}
      <div 
        className={`absolute bottom-0 left-0 right-0 px-8 py-4 border-t border-[var(--cyber-gray-800)] bg-[var(--cyber-black)]/80 backdrop-blur-sm transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        style={{ transitionDelay: '1200ms' }}
      >
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[var(--cyber-green)] animate-pulse" />
              <span className="text-xs font-[family-name:var(--font-mono)] text-[var(--cyber-gray-400)]">
                SYSTEM ONLINE
              </span>
            </div>
            <div className="w-px h-4 bg-[var(--cyber-gray-700)]" />
            <span className="text-xs font-[family-name:var(--font-mono)] text-[var(--cyber-gray-500)]">
              v2.4.1-STABLE
            </span>
          </div>
          
          <div className="flex items-center gap-6">
            <span className="text-xs font-[family-name:var(--font-mono)] text-[var(--cyber-gray-500)]">
              BHUBANESWAR_NODE
            </span>
            <div className="w-px h-4 bg-[var(--cyber-gray-700)]" />
            <span className="text-xs font-[family-name:var(--font-mono)] text-[var(--cyber-gray-500)]">
              LATENCY: 12ms
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
