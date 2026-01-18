'use client';

import { forwardRef, type InputHTMLAttributes, useId, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface CyberSliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  showValue?: boolean;
  unit?: string;
  variant?: 'cyan' | 'yellow' | 'magenta' | 'gradient';
}

const CyberSlider = forwardRef<HTMLInputElement, CyberSliderProps>(
  (
    {
      className,
      label,
      showValue = true,
      unit = '%',
      variant = 'gradient',
      value,
      min = 0,
      max = 100,
      ...props
    },
    ref
  ) => {
    const id = useId();
    const [isActive, setIsActive] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    
    const currentValue = Number(value || 0);
    const minVal = Number(min);
    const maxVal = Number(max);
    const percentage = ((currentValue - minVal) / (maxVal - minVal)) * 100;

    // Page load flicker effect
    useEffect(() => {
      const timer = setTimeout(() => setIsMounted(true), 100);
      return () => clearTimeout(timer);
    }, []);

    const trackColors = {
      cyan: 'var(--cyber-cyan)',
      yellow: 'var(--cyber-yellow)',
      magenta: 'var(--cyber-magenta)',
      gradient: 'linear-gradient(90deg, var(--cyber-cyan), var(--cyber-yellow))',
    };

    const glowColors = {
      cyan: 'rgba(0,234,255,0.6)',
      yellow: 'rgba(252,238,9,0.6)',
      magenta: 'rgba(255,0,85,0.6)',
      gradient: 'rgba(0,234,255,0.6)',
    };

    const thumbColors = {
      cyan: 'var(--cyber-cyan)',
      yellow: 'var(--cyber-yellow)',
      magenta: 'var(--cyber-magenta)',
      gradient: 'var(--cyber-yellow)',
    };

    return (
      <div 
        className={cn(
          'w-full cyber-slider-container',
          !isMounted && 'cyber-flicker-in',
          className
        )}
      >
        {/* Label and Value Header */}
        {(label || showValue) && (
          <div className="flex items-center justify-between mb-3">
            {label && (
              <label
                htmlFor={id}
                className={cn(
                  "text-[10px] uppercase tracking-[0.2em] font-semibold",
                  "font-[family-name:var(--font-orbitron)]",
                  "text-[var(--cyber-gray-200)]",
                  "transition-colors duration-200",
                  isActive && "text-[var(--cyber-white)]"
                )}
              >
                <span className="text-[var(--cyber-cyan)] mr-1">{"//"}</span>
                {label}
              </label>
            )}
            {showValue && (
              <div 
                className={cn(
                  "relative px-3 py-1",
                  "bg-[var(--cyber-black)]",
                  "border border-[var(--cyber-gray-400)]",
                  "transition-all duration-200",
                  isActive && "border-[var(--cyber-cyan)] cyber-value-glow"
                )}
                style={{
                  clipPath: 'polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))',
                }}
              >
                {/* Scanline overlay on value */}
                <div className="absolute inset-0 cyber-scanline-subtle opacity-30 pointer-events-none" />
                
                <span
                  className={cn(
                    "font-[family-name:var(--font-jetbrains)] text-sm font-bold tracking-wider",
                    "transition-all duration-200",
                    isActive && "cyber-neon-pulse"
                  )}
                  style={{ 
                    color: thumbColors[variant],
                    textShadow: isActive ? `0 0 10px ${glowColors[variant]}, 0 0 20px ${glowColors[variant]}` : 'none'
                  }}
                >
                  {currentValue.toString().padStart(2, '0')}
                  <span className="text-[var(--cyber-gray-300)] text-xs ml-0.5">{unit}</span>
                </span>
              </div>
            )}
          </div>
        )}

        {/* Slider Track Container */}
        <div 
          className={cn(
            "relative h-8 flex items-center group",
            "cursor-pointer"
          )}
        >
          {/* Track Background with Border */}
          <div 
            className={cn(
              "absolute w-full h-[3px]",
              "bg-[var(--cyber-black)]",
              "border border-[var(--cyber-gray-500)]",
              "transition-all duration-200",
              isActive && "border-[var(--cyber-gray-400)]"
            )}
          >
            {/* Inner track groove */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--cyber-gray-500)] to-transparent opacity-50" />
          </div>

          {/* Filled Track - Neon Glow */}
          <div
            className={cn(
              "absolute h-[3px] transition-all duration-100",
              isActive && "cyber-track-glow"
            )}
            style={{
              width: `${percentage}%`,
              background: trackColors[variant],
              boxShadow: isActive 
                ? `0 0 8px ${glowColors[variant]}, 0 0 15px ${glowColors[variant]}, 0 1px 0 ${glowColors[variant]}`
                : `0 0 4px ${glowColors[variant]}`,
            }}
          />

          {/* Track Tick Marks */}
          <div className="absolute w-full h-full flex justify-between items-center px-0 pointer-events-none">
            {[0, 25, 50, 75, 100].map((tick) => (
              <div
                key={tick}
                className={cn(
                  "w-px h-2",
                  percentage >= tick ? "bg-[var(--cyber-gray-300)]" : "bg-[var(--cyber-gray-500)]",
                  "transition-colors duration-200"
                )}
              />
            ))}
          </div>

          {/* Native Range Input */}
          <input
            ref={ref}
            id={id}
            type="range"
            value={value}
            min={min}
            max={max}
            onFocus={() => setIsActive(true)}
            onBlur={() => setIsActive(false)}
            onMouseDown={() => setIsActive(true)}
            onMouseUp={() => setIsActive(false)}
            onTouchStart={() => setIsActive(true)}
            onTouchEnd={() => setIsActive(false)}
            className={cn(
              'relative w-full h-8 bg-transparent appearance-none cursor-pointer z-10',
              // Hide native thumb - we use custom one
              '[&::-webkit-slider-thumb]:appearance-none',
              '[&::-webkit-slider-thumb]:w-0',
              '[&::-webkit-slider-thumb]:h-0',
              '[&::-moz-range-thumb]:appearance-none',
              '[&::-moz-range-thumb]:w-0',
              '[&::-moz-range-thumb]:h-0',
              '[&::-moz-range-thumb]:border-none',
              '[&::-moz-range-track]:bg-transparent'
            )}
            {...props}
          />

          {/* Custom Sharp Rectangular Thumb */}
          <div
            className={cn(
              "absolute pointer-events-none transition-all duration-100",
              "w-4 h-6",
              "flex items-center justify-center",
              isActive && "scale-110"
            )}
            style={{
              left: `calc(${percentage}% - 8px)`,
            }}
          >
            {/* Thumb outer glow */}
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-200",
                isActive ? "opacity-100" : "opacity-0"
              )}
              style={{
                background: glowColors[variant],
                filter: 'blur(8px)',
              }}
            />
            
            {/* Thumb body - sharp rectangle */}
            <div
              className={cn(
                "relative w-full h-full",
                "border-2 transition-all duration-100"
              )}
              style={{
                background: `linear-gradient(180deg, ${thumbColors[variant]} 0%, var(--cyber-black) 50%, ${thumbColors[variant]} 100%)`,
                borderColor: thumbColors[variant],
                boxShadow: isActive 
                  ? `0 0 10px ${glowColors[variant]}, inset 0 0 5px ${glowColors[variant]}`
                  : `0 0 5px ${glowColors[variant]}`,
                clipPath: 'polygon(2px 0, 100% 0, 100% calc(100% - 2px), calc(100% - 2px) 100%, 0 100%, 0 2px)',
              }}
            >
              {/* Inner highlight line */}
              <div 
                className="absolute left-1/2 top-1 bottom-1 w-px -translate-x-1/2"
                style={{ background: thumbColors[variant] }}
              />
            </div>

            {/* Thumb corner accents */}
            <div 
              className="absolute -top-1 -left-1 w-2 h-2 border-t border-l transition-colors duration-200"
              style={{ borderColor: isActive ? thumbColors[variant] : 'var(--cyber-gray-400)' }}
            />
            <div 
              className="absolute -bottom-1 -right-1 w-2 h-2 border-b border-r transition-colors duration-200"
              style={{ borderColor: isActive ? thumbColors[variant] : 'var(--cyber-gray-400)' }}
            />
          </div>
        </div>

        {/* Min/Max Labels with decorative lines */}
        <div className="flex justify-between mt-2 items-center">
          <div className="flex items-center gap-1">
            <div className="w-3 h-px bg-[var(--cyber-gray-500)]" />
            <span className="text-[9px] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)] uppercase">
              {min}{unit}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[9px] text-[var(--cyber-gray-400)] font-[family-name:var(--font-mono)] uppercase">
              {max}{unit}
            </span>
            <div className="w-3 h-px bg-[var(--cyber-gray-500)]" />
          </div>
        </div>
      </div>
    );
  }
);

CyberSlider.displayName = 'CyberSlider';

export { CyberSlider };
