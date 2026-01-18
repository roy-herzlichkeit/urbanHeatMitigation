'use client';

import { useEffect, useState } from 'react';

export function CyberBackground() {
  const [flickerActive, setFlickerActive] = useState(false);

  useEffect(() => {
    // Random flicker effect
    const flickerInterval = setInterval(() => {
      if (Math.random() > 0.97) { // 3% chance every interval
        setFlickerActive(true);
        setTimeout(() => setFlickerActive(false), 100 + Math.random() * 150);
      }
    }, 2000);

    return () => clearInterval(flickerInterval);
  }, []);

  return (
    <div className="cyber-background" aria-hidden="true">
      {/* Dot grid layer */}
      <div className="cyber-bg-dotgrid" />

      {/* Scanlines overlay */}
      <div className="cyber-bg-scanlines" />

      {/* Noise texture */}
      <div className="cyber-bg-noise" />

      {/* Vignette */}
      <div className="cyber-bg-vignette" />

      {/* Occasional flicker */}
      <div className={`cyber-bg-flicker ${flickerActive ? 'active' : ''}`} />

      {/* Subtle grid pulse */}
      <div className="cyber-bg-grid-pulse" />

      {/* Corner HUD accents */}
      <div className="cyber-bg-corner cyber-bg-corner-tl" />
      <div className="cyber-bg-corner cyber-bg-corner-tr" />
      <div className="cyber-bg-corner cyber-bg-corner-bl" />
      <div className="cyber-bg-corner cyber-bg-corner-br" />
    </div>
  );
}
