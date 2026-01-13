// filepath: src/components/game/clock-quest/WorldMap.tsx
// Interactive World Map for Global Seasonal Challenge
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Season, CityTimeZone } from './types';
import { CITIES } from './data';

interface WorldMapProps {
  selectedCityId?: string;
  season: Season;
  highlightDSTCities?: boolean;
  onCitySelect?: (city: CityTimeZone) => void;
  showTimezoneLines?: boolean;
  animateDST?: boolean;
  className?: string;
}

// Approximate city positions on a simple world map (% from top-left)
const CITY_POSITIONS: Record<string, { x: number; y: number }> = {
  // North America
  nyc: { x: 25, y: 35 },
  la: { x: 12, y: 38 },
  chicago: { x: 22, y: 33 },

  // Europe
  london: { x: 47, y: 28 },
  paris: { x: 49, y: 30 },
  berlin: { x: 52, y: 28 },
  moscow: { x: 60, y: 25 },

  // Asia
  delhi: { x: 70, y: 40 },
  mumbai: { x: 68, y: 45 },
  tokyo: { x: 88, y: 35 },
  beijing: { x: 82, y: 33 },
  singapore: { x: 78, y: 55 },
  dubai: { x: 62, y: 42 },

  // Australia & Oceania
  sydney: { x: 90, y: 72 },
  melbourne: { x: 88, y: 75 },
  auckland: { x: 95, y: 75 },

  // South America
  saopaulo: { x: 32, y: 68 },
  buenosaires: { x: 30, y: 75 },

  // Africa
  cairo: { x: 55, y: 42 },
  johannesburg: { x: 55, y: 70 },
};

// Get timezone line position (0 = UTC, each line = 15 degrees = 1 hour)
const getTimezoneLineX = (offset: number): number => {
  // UTC is at center (50%), each hour offset is ~4.17% width
  return 50 + (offset * 4.17);
};

export function WorldMap({
  selectedCityId,
  season,
  highlightDSTCities = false,
  onCitySelect,
  showTimezoneLines = true,
  animateDST = false,
  className,
}: WorldMapProps) {
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [dstAnimating, setDstAnimating] = useState(false);

  // Trigger DST animation
  useEffect(() => {
    if (animateDST) {
      setDstAnimating(true);
      setTimeout(() => setDstAnimating(false), 2000);
    }
  }, [animateDST, season]);

  // Calculate local time for a city
  const getLocalTime = (city: CityTimeZone): string => {
    const now = new Date();
    let offset = city.utcOffset;

    // Add DST offset if applicable
    if (city.observesDST) {
      const isNorthernHemisphere = city.hemisphere === 'north';
      const isSummer = season === 'summer';
      if ((isNorthernHemisphere && isSummer) || (!isNorthernHemisphere && !isSummer)) {
        offset += city.dstOffset || 1;
      }
    }

    // Handle decimal offsets (e.g., +5.5 for India = 5 hours 30 minutes)
    const offsetHours = Math.floor(offset);
    const offsetMinutes = Math.round((offset - offsetHours) * 60);

    const utcHours = now.getUTCHours();
    const utcMinutes = now.getUTCMinutes();

    // Calculate total minutes and convert back to hours:minutes
    let totalMinutes = utcHours * 60 + utcMinutes + offsetHours * 60 + offsetMinutes;

    // Handle day wraparound
    if (totalMinutes < 0) totalMinutes += 24 * 60;
    if (totalMinutes >= 24 * 60) totalMinutes -= 24 * 60;

    const localHours = Math.floor(totalMinutes / 60);
    const localMinutes = totalMinutes % 60;

    return `${localHours.toString().padStart(2, '0')}:${localMinutes.toString().padStart(2, '0')}`;
  };

  // Check if city is in DST mode
  const isDSTActive = (city: CityTimeZone): boolean => {
    if (!city.observesDST) return false;
    const isNorthernHemisphere = city.hemisphere === 'north';
    const isSummer = season === 'summer';
    return (isNorthernHemisphere && isSummer) || (!isNorthernHemisphere && !isSummer);
  };

  return (
    <div className={cn('relative w-full aspect-[2/1] rounded-2xl overflow-hidden', className)}>
      {/* Map Background - Simple gradient representation */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-200 via-blue-100 to-blue-50">
        {/* Continents (simplified shapes) */}
        <svg viewBox="0 0 100 50" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
          {/* North America */}
          <path
            d="M5,10 Q15,8 25,12 L28,20 L25,28 L18,32 L10,28 L5,18 Z"
            fill="#8BC34A"
            opacity={0.6}
          />
          {/* South America */}
          <path
            d="M25,32 Q30,35 32,42 L30,48 L25,48 L22,42 L23,35 Z"
            fill="#8BC34A"
            opacity={0.6}
          />
          {/* Europe */}
          <path
            d="M42,10 Q50,8 55,12 L56,18 L52,22 L45,20 L42,15 Z"
            fill="#8BC34A"
            opacity={0.6}
          />
          {/* Africa */}
          <path
            d="M45,22 Q52,24 55,30 L54,40 L48,45 L42,40 L43,28 Z"
            fill="#8BC34A"
            opacity={0.6}
          />
          {/* Asia */}
          <path
            d="M55,10 Q70,8 85,15 L88,25 L82,32 L70,35 L60,28 L56,18 Z"
            fill="#8BC34A"
            opacity={0.6}
          />
          {/* Australia */}
          <path
            d="M82,38 Q90,36 94,40 L95,46 L88,48 L82,45 Z"
            fill="#8BC34A"
            opacity={0.6}
          />
        </svg>

        {/* Day/Night overlay */}
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-1000',
            season === 'winter' ? 'bg-gradient-to-r from-blue-900/30 via-transparent to-orange-200/20' : 'bg-gradient-to-r from-orange-200/20 via-transparent to-blue-900/30'
          )}
        />
      </div>

      {/* Timezone lines */}
      {showTimezoneLines && (
        <div className="absolute inset-0 pointer-events-none">
          {[-12, -9, -6, -3, 0, 3, 6, 9, 12].map((offset) => (
            <div
              key={offset}
              className="absolute top-0 bottom-0 w-px bg-gray-400/30"
              style={{ left: `${getTimezoneLineX(offset)}%` }}
            >
              <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 text-[8px] text-gray-500 bg-white/80 px-1 rounded">
                {offset >= 0 ? `+${offset}` : offset}
              </div>
            </div>
          ))}
          {/* Prime Meridian (UTC) highlighted */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-400/60"
            style={{ left: '50%' }}
          >
            <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-bold text-red-600 bg-white/90 px-1 rounded">
              UTC
            </div>
          </div>
        </div>
      )}

      {/* City markers */}
      {CITIES.map((city) => {
        const pos = CITY_POSITIONS[city.id];
        if (!pos) return null;

        const isSelected = selectedCityId === city.id;
        const isHovered = hoveredCity === city.id;
        const hasDST = city.observesDST;
        const dstActive = isDSTActive(city);

        return (
          <motion.div
            key={city.id}
            className="absolute"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            initial={false}
            animate={{
              scale: isSelected ? 1.3 : isHovered ? 1.15 : 1,
              zIndex: isSelected || isHovered ? 20 : 10,
            }}
          >
            {/* City dot */}
            <button
              onClick={() => onCitySelect?.(city)}
              onMouseEnter={() => setHoveredCity(city.id)}
              onMouseLeave={() => setHoveredCity(null)}
              className={cn(
                'relative -translate-x-1/2 -translate-y-1/2 rounded-full transition-all',
                'flex items-center justify-center',
                isSelected ? 'w-8 h-8' : 'w-5 h-5',
                hasDST && highlightDSTCities ? (dstActive ? 'bg-orange-400' : 'bg-blue-400') : 'bg-indigo-500',
                isSelected && 'ring-4 ring-yellow-400 ring-offset-2',
                'hover:ring-2 hover:ring-white',
                'shadow-lg cursor-pointer',
              )}
            >
              <span className="text-xs">{city.emoji}</span>

              {/* DST indicator */}
              {hasDST && dstAnimating && (
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-yellow-400"
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 1, repeat: 2 }}
                />
              )}
            </button>

            {/* City tooltip */}
            <AnimatePresence>
              {(isHovered || isSelected) && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={cn(
                    'absolute left-1/2 -translate-x-1/2 bottom-full mb-2',
                    'bg-white rounded-lg shadow-xl p-2 min-w-[120px]',
                    'border-2',
                    hasDST ? (dstActive ? 'border-orange-300' : 'border-blue-300') : 'border-gray-200',
                  )}
                >
                  <div className="text-center">
                    <div className="font-bold text-sm text-gray-900">{city.name}</div>
                    <div className="text-xs text-gray-500">{city.country}</div>
                    <div className="text-lg font-mono font-bold text-indigo-600 mt-1">
                      {getLocalTime(city)}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      UTC{city.utcOffset >= 0 ? '+' : ''}{city.utcOffset}
                      {dstActive && <span className="text-orange-500 ml-1">(DST +1)</span>}
                    </div>
                    {hasDST && (
                      <div className={cn(
                        'text-[10px] mt-1 px-1 py-0.5 rounded',
                        dstActive ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700',
                      )}>
                        {dstActive ? '☀️ DST Active' : '❄️ Standard Time'}
                      </div>
                    )}
                    {!hasDST && (
                      <div className="text-[10px] mt-1 px-1 py-0.5 rounded bg-gray-100 text-gray-600">
                        No DST
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}

      {/* Legend */}
      <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm rounded-lg p-2 text-[10px] shadow-md">
        <div className="font-bold text-gray-700 mb-1">Legend</div>
        <div className="flex items-center gap-1 mb-0.5">
          <div className="w-3 h-3 rounded-full bg-orange-400" />
          <span>DST Active</span>
        </div>
        <div className="flex items-center gap-1 mb-0.5">
          <div className="w-3 h-3 rounded-full bg-blue-400" />
          <span>Standard Time</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-indigo-500" />
          <span>No DST</span>
        </div>
      </div>

      {/* Season indicator */}
      <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1 shadow-md">
        <span className="text-lg mr-1">{season === 'summer' ? '☀️' : '❄️'}</span>
        <span className="text-sm font-bold text-gray-700 capitalize">{season}</span>
      </div>

      {/* DST Animation overlay */}
      <AnimatePresence>
        {dstAnimating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-yellow-400/20 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              className="bg-white rounded-2xl px-6 py-4 shadow-2xl text-center"
            >
              <div className="text-4xl mb-2">
                {season === 'summer' ? '⏰➡️' : '⏰⬅️'}
              </div>
              <div className="font-bold text-lg text-gray-900">
                {season === 'summer' ? 'Spring Forward!' : 'Fall Back!'}
              </div>
              <div className="text-sm text-gray-600">
                Clocks {season === 'summer' ? 'move forward 1 hour' : 'move back 1 hour'}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WorldMap;

