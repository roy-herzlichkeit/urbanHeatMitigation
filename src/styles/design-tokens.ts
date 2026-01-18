/**
 * CYBERPUNK DESIGN SYSTEM - TypeScript Design Tokens
 * Urban Heat Island Mitigation Planner
 * 
 * Use these tokens in TypeScript/React components for consistent styling.
 */

export const colors = {
  // Core Backgrounds
  black: {
    DEFAULT: '#050505',
    light: '#0a0a0a',
    elevated: '#111111',
    surface: '#1a1a1a',
  },
  
  // Primary - Neon Yellow (CTA actions)
  yellow: {
    DEFAULT: '#fcee09',
    dim: '#c9be07',
    glow: 'rgba(252, 238, 9, 0.4)',
    subtle: 'rgba(252, 238, 9, 0.1)',
  },
  
  // Secondary - Neon Cyan (Accent/Info)
  cyan: {
    DEFAULT: '#00eaff',
    dim: '#00b8c9',
    glow: 'rgba(0, 234, 255, 0.4)',
    subtle: 'rgba(0, 234, 255, 0.1)',
  },
  
  // Danger/Warning - Magenta
  magenta: {
    DEFAULT: '#ff0055',
    dim: '#cc0044',
    glow: 'rgba(255, 0, 85, 0.4)',
  },
  
  // Success/Positive - Green
  green: {
    DEFAULT: '#00ff9d',
    dim: '#00cc7d',
    glow: 'rgba(0, 255, 157, 0.4)',
  },
  
  // Neutrals
  white: '#f0f0f0',
  gray: {
    100: '#d0d0d0',
    200: '#a0a0a0',
    300: '#707070',
    400: '#404040',
    500: '#2a2a2a',
  },
} as const;

export const fonts = {
  display: "'Orbitron', 'Rajdhani', 'Arial Black', sans-serif",
  body: "'Rajdhani', 'Share Tech', 'Segoe UI', sans-serif",
  mono: "'JetBrains Mono', 'Share Tech Mono', 'Consolas', monospace",
} as const;

// Typography System
export const typography = {
  // Font Sizes (rem)
  fontSize: {
    xs: '0.5625rem',    // 9px - captions
    sm: '0.625rem',     // 10px - labels
    base: '0.875rem',   // 14px - small body
    md: '1rem',         // 16px - body
    lg: '1.125rem',     // 18px - large body
    xl: '1.25rem',      // 20px - lead
    '2xl': '1.5rem',    // 24px - h4
    '3xl': '2rem',      // 32px - h3
    '4xl': '2.5rem',    // 40px - h2
    '5xl': '3.5rem',    // 56px - h1
    '6xl': '4.5rem',    // 72px - display
    '7xl': '6rem',      // 96px - hero
    '8xl': '8rem',      // 128px - mega
  },
  
  // Font Weights
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },
  
  // Letter Spacing
  letterSpacing: {
    tighter: '-0.04em',  // Hero headlines
    tight: '-0.02em',    // Headlines
    normal: '0',         // Body
    wide: '0.1em',       // Labels
    wider: '0.15em',     // Status text
    widest: '0.25em',    // Captions
    ultra: '0.35em',     // Maximum spread
  },
  
  // Line Heights
  lineHeight: {
    none: 1,
    tight: 1.1,
    snug: 1.25,
    normal: 1.5,
    relaxed: 1.65,
    loose: 1.8,
  },
  
  // Text Presets
  presets: {
    // Display/Hero text
    hero: {
      fontFamily: "'Orbitron', sans-serif",
      fontWeight: 900,
      letterSpacing: '-0.04em',
      lineHeight: 0.85,
      textTransform: 'uppercase' as const,
    },
    
    // Section headings
    heading: {
      fontFamily: "'Orbitron', sans-serif",
      fontWeight: 800,
      letterSpacing: '-0.02em',
      lineHeight: 0.95,
      textTransform: 'uppercase' as const,
    },
    
    // Subheadings
    subheading: {
      fontFamily: "'Orbitron', sans-serif",
      fontWeight: 600,
      letterSpacing: '0.15em',
      lineHeight: 1,
      textTransform: 'uppercase' as const,
    },
    
    // Body text
    body: {
      fontFamily: "'Rajdhani', sans-serif",
      fontWeight: 400,
      letterSpacing: '0',
      lineHeight: 1.7,
    },
    
    // Lead paragraph
    lead: {
      fontFamily: "'Rajdhani', sans-serif",
      fontWeight: 500,
      letterSpacing: '0',
      lineHeight: 1.6,
    },
    
    // Labels (UI)
    label: {
      fontFamily: "'Orbitron', sans-serif",
      fontWeight: 600,
      letterSpacing: '0.2em',
      lineHeight: 1,
      textTransform: 'uppercase' as const,
    },
    
    // Status/System text
    status: {
      fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 500,
      letterSpacing: '0.25em',
      lineHeight: 1,
      textTransform: 'uppercase' as const,
    },
    
    // Data values
    data: {
      fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 700,
      letterSpacing: '0.02em',
      lineHeight: 1,
      fontVariantNumeric: 'tabular-nums' as const,
    },
    
    // Code/Terminal
    code: {
      fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 400,
      letterSpacing: '0',
      lineHeight: 1.5,
    },
    
    // Caption text
    caption: {
      fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 400,
      letterSpacing: '0.15em',
      lineHeight: 1.2,
      textTransform: 'uppercase' as const,
    },
  },
} as const;

export const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
} as const;

export const borderWidth = {
  thin: '1px',
  medium: '2px',
  thick: '3px',
} as const;

export const cornerCuts = {
  sm: '8px',
  md: '12px',
  lg: '20px',
} as const;

export const transitions = {
  fast: '150ms',
  normal: '250ms',
  slow: '400ms',
} as const;

export const zIndex = {
  base: 0,
  elevated: 10,
  overlay: 100,
  modal: 1000,
  toast: 9999,
} as const;

// Clip-path presets for cut corners
export const clipPaths = {
  // Top-right corner cut
  cutTopRight: (size: string = '12px') => 
    `polygon(0 0, calc(100% - ${size}) 0, 100% ${size}, 100% 100%, 0 100%)`,
  
  // Top-right and bottom-left corner cuts
  cutDiagonal: (size: string = '12px') => 
    `polygon(0 0, calc(100% - ${size}) 0, 100% ${size}, 100% 100%, ${size} 100%, 0 calc(100% - ${size}))`,
  
  // Top-left and bottom-right corner cuts (reverse diagonal)
  cutDiagonalReverse: (size: string = '12px') => 
    `polygon(${size} 0, 100% 0, 100% calc(100% - ${size}), calc(100% - ${size}) 100%, 0 100%, 0 ${size})`,
  
  // Diamond shape (for slider thumbs)
  diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
  
  // Hexagon
  hexagon: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
} as const;

// Box shadow presets
export const shadows = {
  glowYellow: `0 0 20px ${colors.yellow.glow}`,
  glowYellowStrong: `0 0 20px ${colors.yellow.glow}, 0 0 40px ${colors.yellow.glow}`,
  glowCyan: `0 0 20px ${colors.cyan.glow}`,
  glowCyanStrong: `0 0 20px ${colors.cyan.glow}, 0 0 40px ${colors.cyan.glow}`,
  glowMagenta: `0 0 20px ${colors.magenta.glow}`,
  glowGreen: `0 0 20px ${colors.green.glow}`,
  panelCyan: `0 0 10px ${colors.cyan.subtle}, inset 0 0 30px rgba(0, 234, 255, 0.03)`,
  panelYellow: `0 0 10px ${colors.yellow.subtle}, inset 0 0 30px rgba(252, 238, 9, 0.03)`,
} as const;

// Gradient presets
export const gradients = {
  cyanYellow: `linear-gradient(90deg, ${colors.cyan.DEFAULT}, ${colors.yellow.DEFAULT})`,
  yellowMagenta: `linear-gradient(90deg, ${colors.yellow.DEFAULT}, ${colors.magenta.DEFAULT})`,
  cyanTransparent: `linear-gradient(90deg, transparent, ${colors.cyan.DEFAULT}, transparent)`,
  yellowTransparent: `linear-gradient(90deg, transparent, ${colors.yellow.DEFAULT}, transparent)`,
  scanlines: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.03) 2px, rgba(0, 0, 0, 0.03) 4px)',
  dotGrid: `radial-gradient(circle, ${colors.gray[400]} 1px, transparent 1px)`,
} as const;

// Animation keyframe names (defined in CSS)
export const animations = {
  glitch: 'glitch',
  glitchSkew: 'glitch-skew',
  flicker: 'flicker',
  shimmer: 'shimmer',
} as const;

// Complete theme object for easy import
export const cyberTheme = {
  colors,
  fonts,
  typography,
  spacing,
  borderWidth,
  cornerCuts,
  transitions,
  zIndex,
  clipPaths,
  shadows,
  gradients,
  animations,
} as const;

export default cyberTheme;
