// filepath: src/components/game/tower-hanoi/ThemedBackground.tsx
import React, { useMemo } from 'react';
import type { HanoiTheme } from '@pequemente/shared/types/hanoi';

interface ThemedBackgroundProps {
  theme: HanoiTheme;
}

// Generate random items for animations
const generateItems = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 10,
    duration: 5 + Math.random() * 10,
    size: 0.5 + Math.random() * 1.5,
  }));

export function ThemedBackground({ theme }: ThemedBackgroundProps) {
  // Memoize random items so they don't regenerate on every render
  const snowflakes = useMemo(() => generateItems(30), []);
  const stars = useMemo(() => generateItems(40), []);
  const planets = useMemo(() => generateItems(3), []);
  const waves = useMemo(() => generateItems(5), []);
  const treasures = useMemo(() => generateItems(4), []);
  const leaves = useMemo(() => generateItems(20), []);
  const butterflies = useMemo(() => generateItems(6), []);
  // Gentle wind gusts for winter theme (occasional translucent streaks)
  // Use larger random delays so gusts feel intermittent
  const gusts = useMemo(() =>
    Array.from({ length: 6 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      // delay up to 30s so gusts are occasional, repeating because CSS animation is infinite
      delay: Math.random() * 30,
      duration: 3 + Math.random() * 6,
      width: 120 + Math.random() * 220,
      top: 5 + Math.random() * 80,
    })),
  []);

  // Soft drifting cloud shapes to make the sky a little darker/moodier sometimes
  const clouds = useMemo(() =>
    Array.from({ length: 3 }, (_, i) => ({
      id: i,
      left: -30 - Math.random() * 40,
      top: 5 + i * 18 + Math.random() * 8,
      width: 220 + Math.random() * 180,
      height: 80 + Math.random() * 60,
      delay: Math.random() * 10,
      duration: 35 + Math.random() * 40,
    })), []);

   return (
     <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
       {/* ===== WINTER THEME: Snowfall ===== */}
       {theme === 'winter' && (
         <>
           {/* Soft cloud overlay + slightly darker tint to make snowfall and UI pop */}
           <div
             className="absolute inset-0 pointer-events-none"
             style={{
               background:
                 'radial-gradient(ellipse at 20% 10%, rgba(170,200,210,0.72), transparent 30%), radial-gradient(ellipse at 80% 30%, rgba(190,220,235,0.62), transparent 30%), rgba(8,20,30,0.08)'
             }}
           />

           {/* Drifting cloud shapes (slow, low-opacity) */}
           {clouds.map((c) => (
             <div
               key={c.id}
               className="absolute rounded-full opacity-60 blur-2xl bg-white/30 animate-drift-cloud"
               style={{
                 left: `${c.left}%`,
                 top: `${c.top}%`,
                 width: `${c.width}px`,
                 height: `${c.height}px`,
                 animationDelay: `${c.delay}s`,
                 animationDuration: `${c.duration}s`,
               }}
             />
           ))}

           {/* Occasional wind gust streaks */}
           {gusts.map((g) => (
             <div
               key={g.id}
               className="absolute animate-wind-gust"
               style={{
                 left: `${g.left}%`,
                 top: `${g.top}%`,
                 width: `${g.width}px`,
                 height: '22px',
                 animationDuration: `${g.duration}s`,
                 animationDelay: `${g.delay}s`,
                 background:
                   'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(240,250,255,0.85) 50%, rgba(255,255,255,0) 100%)',
                 transform: 'translateX(-40vw) skewX(-6deg)',
                 filter: 'blur(6px) contrast(1.1)',
                 opacity: 0.5,
               }}
             />
           ))}

           {/* Snowflakes - using light blue for visibility on light bg */}
           {snowflakes.map((flake) => (
             <div
               key={flake.id}
               className="absolute animate-snowfall"
               style={{
                 left: `${flake.left}%`,
                 top: '-5%',
                 fontSize: `${flake.size * 1.2}rem`,
                 animationDuration: `${flake.duration}s`,
                 animationDelay: `${flake.delay}s`,
                 color: '#a0d2db',
                 textShadow: '0 0 8px rgba(255,255,255,0.9), 0 0 4px rgba(100,180,220,0.8)',
                 filter: 'drop-shadow(0 2px 4px rgba(100,150,200,0.4))',
               }}
             >
               ❄
             </div>
           ))}

           {/* Gentle snow mist at bottom */}
           <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-blue-200/40 to-transparent" />

           {/* Cute winter decorations */}
           <div className="absolute bottom-4 left-4 text-4xl animate-bounce-slow opacity-70">⛄</div>
           <div className="absolute bottom-4 right-4 text-4xl animate-bounce-slow opacity-70" style={{ animationDelay: '1s' }}>🎿</div>
           <div className="absolute top-16 right-8 text-3xl opacity-50">☃️</div>
         </>
       )}

       {/* ===== SPACE THEME: Stars & Planets ===== */}
       {theme === 'space' && (
         <>
           {/* Twinkling stars */}
           {stars.map((star) => (
             <div
               key={star.id}
               className="absolute rounded-full bg-white animate-twinkle"
               style={{
                 left: `${star.left}%`,
                 top: `${Math.random() * 80}%`,
                 width: `${2 + star.size * 2}px`,
                 height: `${2 + star.size * 2}px`,
                 animationDuration: `${1 + star.duration * 0.3}s`,
                 animationDelay: `${star.delay}s`,
                 boxShadow: '0 0 6px 2px rgba(255,255,255,0.6)',
               }}
             />
           ))}
           {/* Floating planets */}
           {planets.map((planet, i) => (
             <div
               key={planet.id}
               className="absolute animate-float-planet"
               style={{
                 left: `${10 + i * 35}%`,
                 top: `${5 + i * 12}%`,
                 animationDuration: `${20 + planet.duration}s`,
                 animationDelay: `${planet.delay}s`,
                 filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.3))',
               }}
             >
               <span style={{ fontSize: `${2.5 + planet.size}rem` }}>
                 {['🪐', '🌙', '🌍'][i % 3]}
               </span>
             </div>
           ))}
           {/* Shooting star */}
           <div className="absolute animate-shooting-star" style={{ top: '20%', left: '-10%' }}>
             <span className="text-3xl">💫</span>
           </div>
           {/* Nebula glow */}
           <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-purple-500/15 blur-3xl" />
           <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-blue-500/15 blur-3xl" />
           {/* UFO flying */}
           <div className="absolute animate-ufo" style={{ top: '30%' }}>
             <span className="text-3xl">🛸</span>
           </div>
           {/* Rocket */}
           <div className="absolute bottom-20 right-8 text-4xl animate-rocket-hover">🚀</div>
           {/* Ground glow for better text visibility */}
           <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-indigo-900/60 to-transparent" />
         </>
       )}

       {/* ===== PIRATE THEME: Ocean & Treasure ===== */}
       {theme === 'pirate' && (
         <>
           {/* Ocean waves */}
           {waves.map((wave, i) => (
             <div
               key={wave.id}
               className="absolute bottom-0 left-0 right-0 animate-wave"
               style={{
                 height: `${60 + i * 20}px`,
                 background: `linear-gradient(180deg, transparent 0%, rgba(59, 130, 246, ${0.1 + i * 0.05}) 100%)`,
                 animationDuration: `${3 + wave.duration * 0.5}s`,
                 animationDelay: `${wave.delay * 0.5}s`,
                 zIndex: i,
               }}
             />
           ))}
           {/* Floating treasure */}
           {treasures.map((t) => (
             <div
               key={t.id}
               className="absolute animate-float-treasure"
               style={{
                 left: `${t.left}%`,
                 bottom: `${5 + Math.random() * 10}%`,
                 animationDuration: `${4 + t.duration}s`,
                 animationDelay: `${t.delay}s`,
               }}
             >
               <span style={{ fontSize: `${1.5 + t.size * 0.5}rem` }}>
                 {['💰', '🏴‍☠️', '⚓', '🦜'][t.id % 4]}
               </span>
             </div>
           ))}
           {/* Seagull flying */}
           <div className="absolute animate-fly-bird" style={{ top: '15%' }}>
             <span className="text-3xl">🕊️</span>
           </div>
           {/* Sun reflection on water */}
           <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-16 bg-yellow-300/20 blur-2xl rounded-full" />
         </>
       )}

       {/* ===== JUNGLE THEME: Leaves & Butterflies ===== */}
       {theme === 'jungle' && (
         <>
           {/* Falling leaves */}
           {leaves.map((leaf) => (
             <div
               key={leaf.id}
               className="absolute animate-fall-leaf"
               style={{
                 left: `${leaf.left}%`,
                 top: '-10%',
                 animationDuration: `${8 + leaf.duration}s`,
                 animationDelay: `${leaf.delay}s`,
               }}
             >
               <span
                 style={{
                   fontSize: `${1 + leaf.size}rem`,
                   display: 'inline-block',
                 }}
               >
                 {['🍃', '🌿', '🍂', '🌸'][leaf.id % 4]}
               </span>
             </div>
           ))}
           {/* Flying butterflies */}
           {butterflies.map((b) => (
             <div
               key={b.id}
               className="absolute animate-flutter"
               style={{
                 left: `${b.left}%`,
                 top: `${20 + Math.random() * 40}%`,
                 animationDuration: `${6 + b.duration}s`,
                 animationDelay: `${b.delay}s`,
               }}
             >
               <span style={{ fontSize: `${1.5 + b.size * 0.3}rem` }}>🦋</span>
             </div>
           ))}
           {/* Vine decoration on sides */}
           <div className="absolute top-0 left-0 text-6xl opacity-40 animate-sway">🌴</div>
           <div className="absolute top-0 right-0 text-6xl opacity-40 animate-sway" style={{ animationDelay: '1s' }}>🌴</div>
           {/* Jungle mist */}
           <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-green-900/20 to-transparent" />
         </>
       )}

       {/* Keyframe animations (inline styles for portability) */}
       <style>{`
        @keyframes snowfall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          10% { opacity: 0.9; }
          90% { opacity: 0.9; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
        .animate-snowfall {
          animation: snowfall linear infinite;
        }

        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.5); }
        }
        .animate-twinkle {
          animation: twinkle ease-in-out infinite;
        }

        @keyframes float-planet {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          25% { transform: translateY(-15px) rotate(5deg); }
          50% { transform: translateY(-5px) rotate(-3deg); }
          75% { transform: translateY(-20px) rotate(3deg); }
        }
        .animate-float-planet {
          animation: float-planet ease-in-out infinite;
        }

        @keyframes shooting-star {
          0% { transform: translate(0, 0) rotate(-45deg); opacity: 1; }
          100% { transform: translate(120vw, 60vh) rotate(-45deg); opacity: 0; }
        }
        .animate-shooting-star {
          animation: shooting-star 4s linear infinite;
          animation-delay: 3s;
        }
        @keyframes drift-cloud {
          0% { transform: translateX(-20vw); opacity: 0.6; }
          10% { opacity: 0.65; }
          50% { transform: translateX(40vw); opacity: 0.55; }
          90% { opacity: 0.4; }
          100% { transform: translateX(120vw); opacity: 0; }
        }
        .animate-drift-cloud {
          animation-name: drift-cloud;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform, opacity;
        }

        @keyframes wind-gust {
          0% { transform: translateX(-40vw); opacity: 0; }
          10% { opacity: 0.6; }
          50% { transform: translateX(40vw); opacity: 0.45; }
          90% { opacity: 0.2; }
          100% { transform: translateX(120vw); opacity: 0; }
        }
        .animate-wind-gust {
          animation-name: wind-gust;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
          will-change: transform, opacity;
        }

        @keyframes ufo {
          0% { transform: translateX(-100px) translateY(0); }
          25% { transform: translateX(25vw) translateY(-20px); }
          50% { transform: translateX(50vw) translateY(10px); }
          75% { transform: translateX(75vw) translateY(-15px); }
          100% { transform: translateX(calc(100vw + 100px)) translateY(0); }
        }
        .animate-ufo {
          animation: ufo 15s ease-in-out infinite;
        }

        @keyframes rocket-hover {
          0%, 100% { transform: translateY(0) rotate(-15deg); }
          50% { transform: translateY(-20px) rotate(-15deg); }
        }
        .animate-rocket-hover {
          animation: rocket-hover 3s ease-in-out infinite;
        }

        @keyframes wave {
          0%, 100% { transform: translateX(0) scaleY(1); }
          25% { transform: translateX(-2%) scaleY(1.05); }
          50% { transform: translateX(0) scaleY(0.95); }
          75% { transform: translateX(2%) scaleY(1.02); }
        }
        .animate-wave {
          animation: wave ease-in-out infinite;
        }

        @keyframes float-treasure {
          0%, 100% { transform: translateY(0) rotate(-5deg); }
          50% { transform: translateY(-15px) rotate(5deg); }
        }
        .animate-float-treasure {
          animation: float-treasure ease-in-out infinite;
        }

        @keyframes fly-bird {
          0% { transform: translateX(-100px); }
          100% { transform: translateX(calc(100vw + 100px)); }
        }
        .animate-fly-bird {
          animation: fly-bird 12s linear infinite;
        }

        @keyframes fall-leaf {
          0% { transform: translateY(-10vh) rotate(0deg) translateX(0); opacity: 0; }
          10% { opacity: 0.9; }
          50% { transform: translateY(50vh) rotate(180deg) translateX(30px); }
          90% { opacity: 0.7; }
          100% { transform: translateY(110vh) rotate(360deg) translateX(-20px); opacity: 0; }
        }
        .animate-fall-leaf {
          animation: fall-leaf linear infinite;
        }

        @keyframes flutter {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(20px, -10px) rotate(10deg); }
          50% { transform: translate(40px, 5px) rotate(-5deg); }
          75% { transform: translate(20px, -15px) rotate(8deg); }
        }
        .animate-flutter {
          animation: flutter ease-in-out infinite;
        }

        @keyframes sway {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(5deg); }
        }
        .animate-sway {
          animation: sway 4s ease-in-out infinite;
          transform-origin: bottom center;
        }
      `}</style>
    </div>
  );
}
