'use client';

import { cn } from '@/lib/utils';

interface CyberGlitchTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'span' | 'p';
  glitchOnHover?: boolean;
}

export function CyberGlitchText({
  text,
  className,
  as: Tag = 'span',
  glitchOnHover = false,
}: CyberGlitchTextProps) {
  return (
    <Tag
      className={cn(
        'relative inline-block',
        glitchOnHover ? 'hover:animate-[glitch-skew_0.5s_ease]' : 'animate-[glitch-skew_4s_infinite_linear_alternate-reverse]',
        className
      )}
      data-text={text}
    >
      {/* Main text */}
      {text}
      
      {/* Glitch layers - only show on hover or always based on prop */}
      <span
        className={cn(
          'absolute top-0 left-0 w-full h-full',
          'text-[var(--cyber-magenta)]',
          '[clip-path:inset(0_0_0_0)]',
          glitchOnHover 
            ? 'opacity-0 group-hover:opacity-100 group-hover:animate-[glitch_0.3s_ease]' 
            : 'animate-[glitch_5s_infinite_linear_alternate-reverse]'
        )}
        style={{ 
          textShadow: '-2px 0 var(--cyber-magenta)',
          left: '2px',
        }}
        aria-hidden="true"
      >
        {text}
      </span>
      <span
        className={cn(
          'absolute top-0 left-0 w-full h-full',
          'text-[var(--cyber-cyan)]',
          '[clip-path:inset(0_0_0_0)]',
          glitchOnHover 
            ? 'opacity-0 group-hover:opacity-100 group-hover:animate-[glitch_0.2s_ease_0.1s]' 
            : 'animate-[glitch_2s_infinite_linear_alternate-reverse]'
        )}
        style={{ 
          textShadow: '-2px 0 var(--cyber-cyan)',
          left: '-2px',
        }}
        aria-hidden="true"
      >
        {text}
      </span>
    </Tag>
  );
}
