'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function CyberTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayChildren, setDisplayChildren] = useState(children);
  const [transitionType, setTransitionType] = useState<'wipe' | 'glitch' | 'slice'>('wipe');
  const isFirstRender = useRef(true);
  const prevPathname = useRef(pathname);

  useEffect(() => {
    // Skip transition on first render
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Only trigger if pathname actually changed
    if (prevPathname.current === pathname) {
      return;
    }
    prevPathname.current = pathname;

    // Randomly select transition type for variety
    const types: ('wipe' | 'glitch' | 'slice')[] = ['wipe', 'glitch', 'slice'];
    setTransitionType(types[Math.floor(Math.random() * types.length)]);
    setIsTransitioning(true);
  }, [pathname]);

  useEffect(() => {
    if (isTransitioning) {
      // Halfway through transition, swap content
      const swapTimer = setTimeout(() => {
        setDisplayChildren(children);
      }, 250);

      // End transition
      const endTimer = setTimeout(() => {
        setIsTransitioning(false);
      }, 500);

      return () => {
        clearTimeout(swapTimer);
        clearTimeout(endTimer);
      };
    }
  }, [isTransitioning, children]);

  // Update children when not transitioning (for initial render)
  useEffect(() => {
    if (!isTransitioning) {
      setDisplayChildren(children);
    }
  }, [children, isTransitioning]);

  return (
    <div className="cyber-transition-wrapper">
      {/* Main content */}
      <div className={`cyber-transition-content ${isTransitioning ? 'transitioning' : ''}`}>
        {displayChildren}
      </div>

      {/* Transition overlay */}
      {isTransitioning && (
        <div className={`cyber-transition-overlay cyber-transition-${transitionType}`}>
          {/* Wipe bars */}
          {transitionType === 'wipe' && (
            <>
              <div className="cyber-wipe-bar cyber-wipe-bar-1" />
              <div className="cyber-wipe-bar cyber-wipe-bar-2" />
              <div className="cyber-wipe-bar cyber-wipe-bar-3" />
              <div className="cyber-wipe-bar cyber-wipe-bar-4" />
              <div className="cyber-wipe-bar cyber-wipe-bar-5" />
              <div className="cyber-neon-flash" />
            </>
          )}

          {/* Glitch blocks */}
          {transitionType === 'glitch' && (
            <>
              <div className="cyber-glitch-block cyber-glitch-block-1" />
              <div className="cyber-glitch-block cyber-glitch-block-2" />
              <div className="cyber-glitch-block cyber-glitch-block-3" />
              <div className="cyber-glitch-block cyber-glitch-block-4" />
              <div className="cyber-glitch-block cyber-glitch-block-5" />
              <div className="cyber-glitch-block cyber-glitch-block-6" />
              <div className="cyber-glitch-block cyber-glitch-block-7" />
              <div className="cyber-glitch-block cyber-glitch-block-8" />
              <div className="cyber-neon-flash cyber-neon-flash-glitch" />
            </>
          )}

          {/* Slice transition */}
          {transitionType === 'slice' && (
            <>
              <div className="cyber-slice cyber-slice-1" />
              <div className="cyber-slice cyber-slice-2" />
              <div className="cyber-slice cyber-slice-3" />
              <div className="cyber-slice cyber-slice-4" />
              <div className="cyber-slice cyber-slice-5" />
              <div className="cyber-slice cyber-slice-6" />
              <div className="cyber-neon-flash cyber-neon-flash-slice" />
            </>
          )}

          {/* Scanline during transition */}
          <div className="cyber-transition-scanline" />
        </div>
      )}
    </div>
  );
}
