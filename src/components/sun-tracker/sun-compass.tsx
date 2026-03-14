'use client';

import { memo } from 'react';

interface SunCompassProps {
  azimuth: number;
  elevation: number;
  isDay: boolean;
}

function SunCompassComponent({ azimuth, elevation, isDay }: SunCompassProps) {
  // Calculate sun position on the compass
  const sunRotation = azimuth - 90;
  const sunSize = Math.min(40, Math.max(20, 40 + elevation / 2));
  
  // Color based on elevation (golden hour effect)
  const getSunColor = () => {
    if (elevation < -4) return '#1a237e'; // Night - deep blue
    if (elevation < 0) return '#3f51b5'; // Blue hour
    if (elevation < 6) return '#ff9800'; // Golden hour
    if (elevation < 12) return '#ffc107'; // Morning/evening
    return '#ffeb3b'; // Day
  };

  const sunColor = getSunColor();
  
  // Cardinal directions
  const directions = [
    { label: 'С', angle: 0 },
    { label: 'СВ', angle: 45 },
    { label: 'В', angle: 90 },
    { label: 'ЮВ', angle: 135 },
    { label: 'Ю', angle: 180 },
    { label: 'ЮЗ', angle: 225 },
    { label: 'З', angle: 270 },
    { label: 'СЗ', angle: 315 }
  ];

  return (
    <div className="relative w-72 h-72 mx-auto">
      {/* Outer ring */}
      <div className="absolute inset-0 rounded-full border-4 border-amber-500/30" />
      
      {/* Horizon line */}
      <div className="absolute inset-8 rounded-full border-2 border-muted-foreground/20" />
      
      {/* Cardinal directions */}
      {directions.map(({ label, angle }) => {
        const rad = (angle * Math.PI) / 180;
        const x = 136 + Math.sin(rad) * 120;
        const y = 136 - Math.cos(rad) * 120;
        
        return (
          <div
            key={label}
            className="absolute text-sm font-bold text-muted-foreground"
            style={{
              left: `${x}px`,
              top: `${y}px`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            {label}
          </div>
        );
      })}
      
      {/* Sun path arc */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 272 272">
        {/* Horizon arc */}
        <path
          d="M 16 136 A 120 120 0 0 1 256 136"
          fill="none"
          stroke="rgba(251, 191, 36, 0.3)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        
        {/* Elevation lines */}
        {[15, 30, 45, 60, 75].map((el) => {
          const rad = (el * Math.PI) / 180;
          const y = 136 - Math.sin(rad) * 80;
          return (
            <line
              key={el}
              x1="56"
              y1={y}
              x2="216"
              y2={y}
              stroke="rgba(255, 255, 255, 0.1)"
              strokeDasharray="2 4"
            />
          );
        })}
      </svg>
      
      {/* Sun indicator with CSS animation */}
      <div
        className="absolute animate-pulse"
        style={{
          left: '50%',
          top: '50%',
          transform: `translate(-50%, -50%) rotate(${sunRotation}deg) translateX(80px) rotate(-${sunRotation}deg)`,
          filter: elevation > 0 
            ? `drop-shadow(0 0 15px ${sunColor})` 
            : 'drop-shadow(0 0 5px rgba(100, 100, 200, 0.5))'
        }}
      >
        <div 
          className="rounded-full flex items-center justify-center"
          style={{
            width: sunSize,
            height: sunSize,
            backgroundColor: sunColor,
            boxShadow: elevation > 0 
              ? `0 0 ${sunSize}px ${sunColor}` 
              : '0 0 10px rgba(100, 100, 200, 0.5)'
          }}
        >
          {elevation < 0 && (
            <span className="text-xs">🌙</span>
          )}
        </div>
      </div>
      
      {/* Center point */}
      <div className="absolute left-1/2 top-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
      
      {/* Elevation indicator */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-center">
        <div className="text-xs text-muted-foreground">Высота солнца</div>
        <div className="text-lg font-bold" style={{ color: sunColor }}>
          {elevation.toFixed(1)}°
        </div>
      </div>
      
      {/* Azimuth indicator */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-center">
        <div className="text-xs text-muted-foreground">Азимут</div>
        <div className="text-lg font-bold text-amber-500">
          {azimuth.toFixed(1)}°
        </div>
      </div>
      
      {/* Day/Night indicator */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2">
        <div className={`w-2 h-2 rounded-full ${isDay ? 'bg-yellow-400' : 'bg-blue-400'}`} />
      </div>
    </div>
  );
}

export const SunCompass = memo(SunCompassComponent);
